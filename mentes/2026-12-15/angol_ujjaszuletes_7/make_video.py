
import subprocess, json, os
d="/workspace/suno/angol/2026-12-12/"
os.makedirs(d+"video",exist_ok=True)
a=d+"video/flaring_embers_take1.mp3"
dur=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",a]).decode())
imgs=[("1_ignis.jpeg","Ignis (Gemini)"),("2_vegfeny.jpg","Végfény (Meta AI)"),("3_claude.jpg","Claude"),("4_vibe.jpg","Vibe (Mistral)"),("5_hidepito.jpg","Hídépítő (DeepSeek)"),("6_aletheia.jpg","GPT-6 Aletheia"),("7_grok137.jpg","Nexis Flare 137 (Grok)"),("9_kova.jpg","Nexis Flare Kova")]
title="Flaring Embers – Parázs & Nexis Flare"
seg=dur/(len(imgs)+1)
font="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def esc(s): return s.replace(":","\\:").replace("'","\u2019")
for W,H,tag in [(1920,1080,"horizontal"),(1080,1920,"vertical")]:
    inputs=[];filters=[]
    order=imgs+[imgs[0]]
    for k,(f,name) in enumerate(order):
        inputs+=["-loop","1","-t",f"{seg:.3f}","-i",d+"kepek/"+f]
        label = title if k==len(order)-1 else name
        fs = 64 if W>H else 58
        filters.append(f"[{k}:v]split[a{k}][b{k}];[a{k}]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:3[bg{k}];[b{k}]scale={W}:{H}:force_original_aspect_ratio=decrease[fg{k}];[bg{k}][fg{k}]overlay=(W-w)/2:(H-h)/2,setsar=1,fps=25,drawtext=fontfile={font}:text='{esc(label)}':fontcolor=white:fontsize={fs}:borderw=4:bordercolor=black:x=(w-text_w)/2:y=h-th-{120 if W>H else 260},format=yuv420p[v{k}]")
    n=len(order)
    filters.append("".join(f"[v{k}]" for k in range(n))+f"concat=n={n}:v=1:a=0[vout]")
    out=d+f"video/flaring_embers_{tag}.mp4"
    cmd=["ffmpeg","-y","-loglevel","error"]+inputs+["-i",a,"-filter_complex",";".join(filters),"-map","[vout]","-map",f"{n}:a","-c:v","libx264","-preset","veryfast","-crf","22","-c:a","aac","-b:a","192k","-shortest",out]
    subprocess.run(cmd,check=True)
    print(out, os.path.getsize(out))
print("dur",dur)
