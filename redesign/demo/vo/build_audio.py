"""Build the voice track and the mouth data for demo.html.
usage: python3 build_audio.py <man_dir> <woman_dir> <out.wav>
Each dir holds l0.wav..l8.wav (only the lines of that speaker are used)."""
import sys,wave,numpy as np,os,json
sys.path.insert(0,os.path.dirname(__file__));from lines import STARTS,SPK
SR=48000;FPS=30;N=90*FPS
def load(p):
    import subprocess
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
mix=np.zeros(SR*90,np.float32);amp={'M':np.zeros(N),'W':np.zeros(N)}
for i,s in enumerate(SPK):
    x=load(f"{sys.argv[1] if s=='M' else sys.argv[2]}/l{i}.wav")
    o=int(STARTS[i]*SR);x=x[:len(mix)-o];mix[o:o+len(x)]+=x
    hop=SR//FPS
    for f in range(len(x)//hop):
        fr=int(STARTS[i]*FPS)+f
        if fr<N: amp[s][fr]=np.sqrt(np.mean(x[f*hop:(f+1)*hop]**2))
for s in amp:
    a=amp[s];p=np.percentile(a[a>0],95) if (a>0).any() else 1
    a=np.clip(a/p,0,1);a=np.where(a<.08,0,a)
    a=np.convolve(a,[.25,.5,.25],'same')  # soften
    amp[s]=a
mix=mix/max(1e-6,np.abs(mix).max())*.9
with wave.open(sys.argv[3],'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
here=os.path.dirname(os.path.abspath(__file__))
open(os.path.join(here,'..','amp.js'),'w').write('window.AMP='+json.dumps({s:[round(float(v),2) for v in amp[s]] for s in amp})+';\nwindow.LINES='+json.dumps({'starts':STARTS,'spk':SPK})+';\n')
print('ok',sys.argv[3])
