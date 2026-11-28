import wave, io, subprocess, json, os
from script_data import S
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
B="/home/claude/vv"
ort=Onnxruntime.load_once(filename=f"{B}/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3")
syn=Synthesizer(ort, OpenJtalk(f"{B}/open_jtalk_dic_utf_8-1.11"))
with VoiceModelFile.open(f"{B}/vvms/15.vvm") as m: syn.load_voice_model(m)
SID=20
rep=[("AI 2027","エーアイ ニーゼロニーナナ"),("AI","エーアイ"),("0時","れいじ"),("ノースラボ","ノース・ラボ"),("20万体","にじゅうまんたい"),("2割","にわり"),("8割","はちわり"),("1か月","いっかげつ"),("7か月","ななかげつ"),("4か月","よんかげつ"),("何か月","なんかげつ"),("1日","いちにち"),("9人","きゅうにん"),("何百億円","なんびゃくおくえん"),("日報","にっぽう"),("主電源","しゅでんげん"),("一台","いちだい"),("一行","いちぎょう"),("何千件","なんぜんけん"),("何重","なんじゅう"),("前の日","まえのひ"),("後片付け","あとかたづけ"),("「",""),("」","、"),("　","、")]
durs=[]
for i,s in enumerate(S,1):
    t=s[1]
    for a,b in rep: t=t.replace(a,b)
    q=syn.create_audio_query(t,SID); q.speed_scale=0.98; q.intonation_scale=1.25; q.pitch_scale=-0.03; q.post_phoneme_length=0.45
    w=syn.synthesis(q,SID); open(f"audio/{i:03d}.wav","wb").write(w)
    with wave.open(io.BytesIO(w)) as f: durs.append(round(f.getnframes()/f.getframerate(),2))
json.dump(durs,open("audio/durations.json","w"))
subprocess.run("ffmpeg -loglevel error -y -f lavfi -i anullsrc=r=24000:cl=mono -t 0.45 audio/gs.wav && ffmpeg -loglevel error -y -f lavfi -i anullsrc=r=24000:cl=mono -t 1.6 audio/gl.wav",shell=True,check=True)
lst=[]; prev=None
for i,s in enumerate(S,1):
    if prev: lst.append("gl.wav" if s[0]!=prev else "gs.wav")
    lst.append(f"{i:03d}.wav"); prev=s[0]
open("audio/list.txt","w").write("".join(f"file '{x}'\n" for x in lst))
subprocess.run('cd audio && ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -af loudnorm=I=-16:TP=-1.5 -ar 48000 -ac 1 -c:a libmp3lame -q:a 3 "../超知能の前夜_01_最初の24時間_ナレーション_もち子さん.mp3"',shell=True,check=True)
print(len(durs), round(sum(durs),1))
