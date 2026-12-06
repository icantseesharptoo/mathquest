# Makes the key-word recordings: one MP3 per word in English and Russian, from Google's text-to-speech,
# into audio/en/<id>.mp3 and audio/ru/<id>.mp3. Run it after adding words to data/terms.js:
#   python tools/make_audio.py
# Words that already have a recording are skipped (delete a file to make it again). Needs Node.js and Python 3.
import json,os,re,subprocess,time,urllib.parse,urllib.request
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=json.loads(subprocess.run(['node','-e',"global.window={};require('./data/terms.js');console.log(JSON.stringify(window.KEYWORDS.D))"],cwd=R,capture_output=True,text=True,encoding='utf8').stdout)
clean=lambda s:re.sub(r'\(.*?\)','',s).strip()
done=bad=0;err=None
for k,d in D.items():
    for lang,i in (('en',0),('ru',1)):
        out=f'{R}/audio/{lang}/{k}.mp3';os.makedirs(os.path.dirname(out),exist_ok=True)
        if os.path.exists(out) and os.path.getsize(out)>1000:continue
        url='https://translate.google.com/translate_tts?'+urllib.parse.urlencode({'ie':'UTF-8','client':'tw-ob','tl':lang,'q':clean(d[i])})
        for t in range(4):
            try:
                b=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read()
                if len(b)>1000 and (b[:3]==b'ID3' or b[:2] in (b'\xff\xf3',b'\xff\xfb')):
                    open(out,'wb').write(b);done+=1;break
            except Exception as e:
                err=e
            time.sleep(2+3*t)
        else:
            bad+=1;print('FAILED',lang,k,err)
        time.sleep(.35)
print('downloaded',done,'failed',bad)
