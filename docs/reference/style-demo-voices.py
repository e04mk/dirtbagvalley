import subprocess, base64, json, os, sys
PV=sys.argv[1] if len(sys.argv)>1 else 'pv'
PIPER='./tts/bin/piper'
# voice profiles: model, length scale (slower > 1), pitch factor (post), tempo kept
V={
 'dad':('en_US-joe-medium',1.0,0.94),'mom':('en_US-kristin-medium',1.0,1.0),'ger':('de_DE-thorsten-medium',1.05,1.0),
 'nig':('en_GB-northern_english_male-medium',0.95,1.0),'las':('sv_SE-nst-medium',0.92,1.07),'fr':('fr_FR-tom-medium',1.0,1.0),
 'sky':('en_US-danny-low',1.15,1.0),'ran':('en_US-ryan-medium',1.0,0.86),'pm':('sv_SE-nst-medium',1.0,0.97),'pf':('sv_SE-lisa-medium',1.0,1.0),
}
B={
 'dad1':('dad',"Honey! Tiny climbers!"),'dad2':('dad',"Is that a guy up there?"),'dad3':('dad',"How do they go potty?"),'dadq':('dad',"How DO you go to the bathroom up there?"),
 'mom1':('mom',"Harold! Bears!"),'mom2':('mom',"Is there a gift shop?"),'mom3':('mom',"Don't feed the squirrels, Harold!"),
 'ger1':('ger',"Iss siss se Hahf Dohm?"),'ger2':('ger',"Wörri bick stohn, ja?"),'ger3':('ger',"Wär iss se Toilett?"),
 'nig1':('nig',"Brew's on, mate!"),'nig2':('nig',"Bloody freezing, innit?"),'nig3m':('nig',"Cheers, mate."),'nig3f':('nig',"Cheers, love."),
 'las1':('las',"Hej! Fiika?"),'las2':('las',"Jeesus, itt is kåld."),'las3':('las',"Hävv ju siin maj kamalått?"),'lasT':('las',"Hävv haaf a sinnamon bann."),
 'sky1':('sky',"Duuude... that's, like, so gnarly?"),'sky2':('sky',"Whoaaa. Chipmunks, man? Radical."),'sky3':('sky',"Bro, I'm totally sending it? So stoked!"),
 'ran1':('ran',"Food in the box, pal."),'ran2':('ran',"Seven nights max, folks."),'ranB':('ran',"Bear! Bear in camp!"),
 'fr1':('fr',"Oh la la, ze peump!"),'fr2':('fr',"Ze Nohze, c'est magnifique!"),
}
P={'elcap':"El Kapp. Tri tausand fiit ov granitt. Suun, damm itt.",'pizza':"Kåld pitsa! Brekkfast is sejvd!",'poop':"Ju puup inn a bägg, sörr.",
 'board':"Partner wåntedd. Nå flejks.",'box':"Inn de bär båx vid ju.",'bear':"Bär! Rann!",'cold':"Itt is kåld. Itt is ållvejs kåld.",
 'fika':"Tänks, Lasse. Ju ar a råck.",'sit':"Aah. Vårm.",'eat':"Granola agenn. Jammi.",'bed':"Gudd najt, El Kapp.",'morning':"Jiisus, så kåld. Gudd mårning.",
 'shoo':"Gett låst, ju littel devvil!",'nofood':"Nå mår fuud. Tippikal.",'down':"Håm, svit håm.",'ramen':"Tåpp Ramen. De dörtbägg kavviar.",'cans':"Sevven känns. Törti fajv sents!",
 'shower':"Hått våter! Aj am a nju pörson.",'deck':"Aj kliin, ju givv pitsa, ja?",'halfdome':"Haaf Dåm. Mejbi next jiir.",'broke':"Nå manni. Tippikal."}
for k,t in P.items(): B['p_'+k+'_m']=('pm',t); B['p_'+k+'_f']=('pf',t)
os.makedirs('wav2',exist_ok=True); out={}
for k,(who,t) in B.items():
    model,ls,pitch=V[who]; raw=f'wav2/{k}_raw.wav'; fin=f'wav2/{k}.wav'
    subprocess.run([PIPER,'-m',model,'--data-dir',PV,'--length-scale',str(ls),'-f',raw,'--',t],check=True,capture_output=True)
    af='highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11'
    if pitch!=1.0: af=f'asetrate=22050*{pitch},aresample=22050,atempo={1/pitch:.4f},'+af
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',af,'-ar','22050','-ac','1','-acodec','pcm_s16le',fin],check=True)
    out[k]='data:audio/wav;base64,'+base64.b64encode(open(fin,'rb').read()).decode()
json.dump(out,open('demo/barks.json','w'))
print(len(out),'clips',sum(len(v) for v in out.values())//1024,'KB')
