# Extrae los 33 puntos de MediaPipe Pose a 30 Hz de un video (formato del banco: {W,H,dur,frames:[[t,[[x,y,vis]...]]]})
import sys, json, gzip, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
src, dst = sys.argv[1], sys.argv[2]
pr = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_side_data=rotation:format=duration', '-of', 'json', src]))
st = pr['streams'][0]; w, h = st['width'], st['height']; dur = float(pr['format']['duration'])
rot = abs(int(next((s['rotation'] for s in st.get('side_data_list', []) if 'rotation' in s), 0)))
if rot in (90, 270): w, h = h, w
esc = 640 / max(w, h); W, H = int(round(w * esc / 2) * 2), int(round(h * esc / 2) * 2)
cmd = ['ffmpeg', '-v', 'quiet', '-i', src, '-vf', f'fps=30,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
op = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path='/home/claude/repo-fuerza/modelos/pose_landmarker_full.task'), running_mode=vision.RunningMode.VIDEO)
det = vision.PoseLandmarker.create_from_options(op)
p = subprocess.Popen(cmd, stdout=subprocess.PIPE); n = W * H * 3; frames = []; i = 0
while True:
    b = p.stdout.read(n)
    if len(b) < n: break
    img = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.frombuffer(b, np.uint8).reshape(H, W, 3))
    r = det.detect_for_video(img, int(i * 1000 / 30)); t = round(i / 30, 3)
    if r.pose_landmarks:
        frames.append([t, [[round(l.x * W, 1), round(l.y * H, 1), round(l.visibility, 2)] for l in r.pose_landmarks[0]]])
    else: frames.append([t, None])
    i += 1
json.dump({'W': W, 'H': H, 'dur': dur, 'frames': frames}, gzip.open(dst, 'wt'))
print(dst, W, H, round(dur, 1), len(frames), sum(1 for f in frames if f[1]))
