import sys,subprocess,wave,os
voice=sys.argv[1]; out=sys.argv[2]; os.makedirs(out,exist_ok=True)
V=f"{os.path.dirname(__file__)}/voices/{voice}.onnx"
L=[(0,8,"It's Sunday night. Twenty tabs open, and none of them talk to each other."),
(8,15,"Meet EdXponential. Twenty tabs. One X."),
(15,27,"Tell Eddy what you lead, and your workspace builds itself around your job: today, this week, what's due."),
(27,40,"Eddy, your AI chief of staff, drafts the busywork. You review. You approve. Nothing goes out without you."),
(40,52,"Coaching cycles schedule their own follow-ups, and compliance dates surface before they're due."),
(52,62,"Founders build the application, the pro forma, and the board, with Eddy stress-testing every number."),
(62,72,"Operations, hiring, special ed, grading, curriculum, tutoring, video, even your own store. Nineteen products. One login."),
(72,80,"And when software isn't enough, get matched with three vetted Ed-Visors. The intro call is free."),
(80,90,"Join the Founding 500: forty percent off for life, with a thirty-day money-back guarantee. Close the tabs. EdXponential.")]
# pronunciation: EdXponential -> "Ed-exponential"
for i,(a,b,t) in enumerate(L):
    tt=t.replace("EdXponential","Ed-exponential")
    f=f"{out}/l{i}.wav"
    subprocess.run(["python3","-m","piper","-m",V,"-f",f,"--length-scale","1.0","--sentence-silence","0.25"],input=tt.encode(),check=True,capture_output=True)
    w=wave.open(f); d=w.getnframes()/w.getframerate()
    print(i,a,b,f"{d:.2f}s", "OVER" if d>(b-a)-0.6 else "ok")
