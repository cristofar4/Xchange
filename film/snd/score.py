# The soundtrack: 46 seconds at 120 beats a minute, F minor on its way to A flat major. Times are film times.
# "This for that" is a tune of three notes (C, E flat, A flat). It names the coins at the start, tells the truth in the glass scene and signs off at the end.
# usage: score.py out.wav [folder for the separate parts]
import sys, numpy as np, soundfile as sf
from synth import *
DUR=46.; N=int(DUR*SR); PAD=4*SR; S16=.125
B={k:np.zeros((N+PAD,2)) for k in('kick','drum','bass','mus','pad','drop','fx','room','hall')}
def put(x,t,g=0,p=None,bus='fx',room=None,hall=None):
    x=pan(x,p or 0) if x.ndim==1 else x; i=int(round(t*SR))
    if i<0: x=x[-i:]; i=0
    x=x[:N+PAD-i]*db(g); B[bus][i:i+len(x)]+=x
    if room is not None: B['room'][i:i+len(x)]+=x*db(room)
    if hall is not None: B['hall'][i:i+len(x)]+=x*db(hall)
def swish(t,d=.5,g=-16,p=(-.6,.6),lo=300,hi=3200,end=700,peak=.6,room=-14,low=.5): put(whoosh(d,peak,lo,hi,end,((0,p[0]),(1,p[1])),low),t-peak*d,g,room=room)   # t = the loudest moment
def line(t,g=-13,d=.8,peak=.36,p=(-.8,.8)): put(shing(d,peak,p=((0,p[0]),(1,p[1]))),t-peak*d,g,hall=-9)                                          # the stroke of light, crossing the middle at t
def back(x): return x[::-1].copy()
KICKS=[]
def K(t,g=-7.,w=1.): put(kick(w),t,g,bus='kick'); KICKS.append((t,1. if g>-10 else .55))
def C_(t,g=-13): put(clap(),t,g,bus='drum',room=-9,hall=-22)
def HH(t,g=-27,p=.18): put(hat(.022+.012*R.random(),1,.97+.06*R.random()),t+(.012 if round(t/S16)%2 else 0),g+R.normal(0,.7),p,bus='drum')
def OH(t,g=-27): put(hat(.085),t,g,-.12,bus='drum',room=-18)
def SH(t,g=-29): put(shaker(),t+(.012 if round(t/S16)%2 else 0),g+(2.5 if round(t/S16)%4==2 else 0),-.35,bus='drum')
def BS(t,n,d=.11,g=-11,**k): put(bass(M(n),d,**k),t,g,bus='bass')
def ST(t,ch,d=.12,g=-17,**k): put(stab(ms(ch),d,**k),t,g-3.5,bus='mus')
def PL(t,m,g=-20,p=0,dec=.14,hall=-10,bus='mus',**k): put(pluck(m,dec,**k),t,g,p,bus=bus,hall=hall)
def CN(t,m,g=-15,p=0,dec=.5,hall=-9,**k): put(coin(float(mf(m)),dec,**k),t,g,p if p else None,hall=hall,room=-14)
FM,DB,AB,EB='Ab3 C4 Eb4 G4','Ab3 C4 Eb4 F4','Bb3 C4 Eb4 Ab4','G3 Bb3 Eb4 F4'; C5,EB5,AB5=M('C5'),M('Eb5'),M('Ab5')

def groove(a,b,chords,full=True,hats=0,stabs=True,claps=True,kicks=True,bright=4200,arp=True,bg=0):
    """four on the floor, bass that answers it, chords that push; chords = [(time, root, notes)...]"""
    st=lambda t:[c for c in chords if c[0]<=t+1e-6][-1]
    for i in range(int(round((b-a)/S16))):
        t=a+i*S16; k=int(round(t/S16)); s=k%16; q=k%4; _,r,ch=st(t); m=M(r)
        if q==0 and kicks: K(t)
        if s in(4,12) and claps: C_(t)
        HH(t,-29+hats+(3 if q==2 else 0),.22 if k%2 else -.10)
        if q==2: OH(t,-28+hats)
        if full: SH(t,-31+hats)
        o={2:0,3:12,6:0,7:0,10:0,11:12,14:0,15:7}.get(s); 
        if o is not None: put(bass(m+o if m+o<52 else m,.10 if s%4!=2 else .13,1500 if full else 800,.06),t+(.012 if k%2 else 0),-11.5+bg-(3 if o else 0),bus='bass')
        if stabs and s in((0,3,6,10,13) if full else (3,10)): put(stab(ms(ch),.10 if s else .20,bright*(1.15 if s in(0,6) else .8),420,.11),t+(.012 if k%2 else 0),(-16 if full else -17.5),bus='mus')
        if arp: n=ms(ch); v=n[(i*3)%4]+12*(1+(i//4)%2); put(pluck(v,.10,1.8,2.,bite=.18),t+(.012 if k%2 else 0),(-25 if full else -29)+(2 if q==0 else 0),(.65 if i%2 else -.65),bus='mus',hall=-12)

# ---------- 0:00  the edge of a coin, close enough to read ----------
put(reese(M('F1'),2.15,((0,70),(.6,170),(1,1500))),0,-17,bus='pad'); put(pad(ms('F3 C4 G4'),1.9,((0,300),(1,2600)),1.3,.2),.05,-24,bus='pad',hall=-8)
t=tt(2.1); u=t/2.1; ring=sum(a*np.sin(TAU*float(mf(M('F4')))*r*t+k)*(.6+.4*np.sin(TAU*(.7+.31*k)*t+k)) for k,(r,a,_) in enumerate(PLATE[:6])); put(ends(ring*u**1.2*.3,.2,.02),0,-25,.15,hall=-6)
put(air(2.0,[(0,2600),(.5,5200),(1,3400)],.5,[(0,0),(.25,.7),(.7,.5),(1,.9)],.8,((0,-.7),(1,.6))),0,-33,hall=-12)
for t0,g in((.0,-13),(.25,-18),(1.0,-12),(1.25,-17)): put(sub(72,43,.03,.12,.35,1.8),t0,g,bus='kick')
for i in range(6): put(coin(5200*(1+.03*i),.05,.5,.6),.42+i*.25,-31+i*.9,-.5+.2*i,hall=-10)                  # the ridges of the lettering going by
swish(1.99,.80,-9,(0,0),180,5200,2600,.96,low=.8); put(riser(.72,float(mf(M('F2'))),float(mf(M('F4'))),1,.5),1.27,-15,hall=-14); put(back(crash(.9)),1.1,-14)

# ---------- 0:02  "You have this."  "You want that." ----------
K(2.0,-5); put(boom(.7,1.1,1.6),2.0,-12,0,hall=-14); ST(2.0,'F3 Ab3 C4 Eb4 G4',.26,-11,hi=5600,dec=.2); BS(2.0,'F1',.24,-9); put(crash(1.6),2.0,-20,hall=-16); put(slam(.9),2.0,-12,room=-10); CN(2.0,M('F5'),-20)
K(2.5,-5); ST(2.5,'Ab3 C4 Eb4 G4 C5',.20,-11,hi=4600,dec=.16); BS(2.5,'F1',.2,-9); C_(2.5,-14); put(slam(1.),2.5,-11,-.1,room=-9); PL(2.5,C5,-15,-.25,.22,bus='fx'); CN(2.5,C5+12,-19,-.25)
for i in range(5): put(relay(1.1+.12*i),2.30+i*.036,-23,-.6+.12*i,room=-9)                                    # the letters of "this." tumbling in
line(3.05,-8,.9,.42); put(riser(.5,220,660,.6,.4),2.55,-22); CN(3.05,AB5+12,-15,0,.7); ST(3.06,AB+' Eb5',.30,-14,hi=5200,dec=.24); BS(3.06,'Ab1',.3,-10); put(sub(200,60,.05,.14,.4,1.8),3.05,-13)
K(3.5,-5); ST(3.5,AB+' Eb5',.22,-10.5,hi=6200,dec=.18); BS(3.5,'Ab1',.2,-9); C_(3.5,-14); put(slam(.9,1.1),3.5,-13,.1,room=-9); PL(3.5,AB5,-14,.25,.24,bus='fx'); CN(3.5,AB5+12,-19,.25)
swish(3.97,.62,-10,(0,0),200,4800,1500,.9,low=.7); put(plop(430,1.),3.93,-10,0,room=-8,hall=-14); PL(3.94,EB5,-15,0,.2,bus='fx'); put(relay(1.4),3.93,-18,room=-9)
K(4.0,-8); BS(4.0,'Eb1',.42,-12,cut=600); put(pad(ms('Bb3 Eb4 F4 Ab4'),.4,((0,900),(1,3800)),.05,.1),4.0,-20,bus='mus')
for i in range(4): HH(4.0+i*S16,-30+i*1.4)

# ---------- 0:04.5  everything round takes its turn ----------
TURN=((4.5,'F1','F3 Ab3 C4 Eb4'),(5.0,'F1','F3 Ab3 C4 Eb4'),(5.5,'Ab1','Ab3 C4 Eb4 G4'),(6.0,'Bb1','F3 Bb3 Db4 F4'),(6.25,'Bb1','F3 Bb3 Db4 F4'),(6.5,'C2','G3 C4 Eb4 G4'),(6.75,'C2','G3 C4 Eb4 G4'),(7.0,'Db2','Ab3 Db4 F4 Ab4'),(7.25,'Db2','Ab3 Db4 F4 C5'),(7.5,'Eb2','Bb3 Eb4 G4 Bb4'),(7.75,'E2','Bb3 E4 G4 Db5'))
for i,(t,r,ch) in enumerate(TURN):
    v=i/10; K(t,-6); ST(t,ch,.13 if t<6 else .10,-14.5+2*v,hi=2600+3600*v,dec=.12); BS(t,r,.16 if t<6 else .10,-10); BS(t+.25 if t<6 else t+S16,r,.09,-13); line(t,-19+1.5*v,.5 if t<6 else .34,.42,(-.8,.8) if i%2 else (.8,-.8)); put(slam(.6,.9+.04*i),t,-16,0,room=-10)
for t in(5.0,6.0,7.0): C_(t,-14)
for i in range(28): t=4.5+i*S16; HH(t,-31+i*.16); 
for i in range(8): t=6+i*.25+S16; OH(t,-29+.3*i)
for i in range(8): put(snare(.7),7.0+i*S16 if i<4 else 7.5+(i-4)*S16,-27+i*1.7,bus='drum',room=-10)
for i in range(4): put(snare(.7),7.75+i*S16/2,-19+i*1.4,bus='drum',room=-10)
put(riser(2.0,float(mf(M('F2'))),float(mf(M('F4'))),1,.4),6.0,-21,hall=-14)
# what each of them sounds like
w=tt(.34); pt=smooth([(0,0),(.22,1),(.42,.1),(.62,1),(1,.0)],w/.34); scr=vcf(saws(45,len(w),.1,3,.4,2**(pt*1.5))+R.standard_normal((len(w),2))*.5,500+3600*pt,2.2,1); put(ends(scr*(.15+pt)[:,None],.004,.02),4.47,-13,-.2,room=-12)
crk=np.zeros(int(.5*SR)); [crk.__setitem__(slice(k,k+90),grit(90/SR,1500,9000,.0006)[:90]*R.uniform(.2,1)) for k in R.integers(0,len(crk)-200,26)]; put(crk,4.55,-20,.2)
put(relay(1.5),4.985,-11,-.1,room=-9); put(relay(1.15),5.055,-13,.1,room=-9); swish(5.02,.22,-24,(0,0),900,5200,2200)
put(plop(560),5.50,-10,-.1,room=-8,hall=-14); put(plop(820,.6),5.575,-12,.15,room=-8); put(modal([2140,3870,5230],[.09,.05,.03],[1,.5,.3],.4),5.53,-19,.25,room=-10,hall=-14)
sq=air(.24,[(0,700),(.3,2300),(1,900)],.8,[(0,.2),(.15,1),(.5,.4),(1,0)],.3); sq*=(.4+.6*np.abs(np.sin(TAU*31*tt(.24))))[:,None]; put(sq,5.98,-11,room=-14); put(plop(300),6.0,-14)
put(sub(165,74,.02,.07,.22,2.),6.25,-8,0,room=-9); put(grit(.05,500,3200,.010),6.25,-9,.05,room=-9)
for t,f in((6.5,1.),(6.625,.84)): put(modal([2650*f,4150*f,6900*f],[.012,.008,.004],[1,.7,.4],.06),t,-10,.1,room=-8)
for i in range(16): put(grit(.012,1800,9500,.002),6.74+R.random()*.16,-15,R.uniform(-.5,.5),room=-14)
put(servo(.26,150,330,((0,.2),(.3,1),(1,0))),6.98,-19,(0),room=-12); swish(7.03,.3,-18,(-.8,.8),300,2600,900)
put(bell(float(mf(M('C6'))),.5,1.4,.4),7.25,-17,0,hall=-2)
CN(7.5,C5+12,-11,-.2,.45); CN(7.75,AB5+12,-11,.2,.45)

# ---------- 0:08  the phone ----------
put(crash(2.2),8.0,-15,hall=-16); put(boom(.8,1.05,1.6),8.0,-11,hall=-14); swish(8.12,.9,-13,(0,0),2600,3800,300,.18); put(shimmer(1.0,26,1500,6500,[float(mf(M(n)+12*o)) for n in('F4','Ab4','C5','Eb5') for o in(0,1,2)],((0,1),(1,.1))),8.02,-16,hall=-8)
A1=[(8,'F1',FM),(10,'Db2',DB),(12,'Ab1',AB),(14,'Eb2',EB)]
groove(8,12,A1,False,0,bright=2600); groove(12,14,A1,False,-3,stabs=False,claps=False,bright=2200,bg=-2); groove(14,15,A1,False,1,bright=3400)
put(pad(ms(FM),2.0,((0,500),(1,900)),.1,.4),8,-25,bus='pad'); put(pad(ms(DB),2.0,((0,700),(1,1200)),.2,.4),10,-24,bus='pad'); put(pad(ms('Ab3 C4 Eb4 Bb4'),2.0,((0,500),(1,1500)),.2,.3),12,-22,bus='pad',hall=-12); put(pad(ms(EB+' Bb4'),1.9,((0,700),(1,5200)),.2,.05),14,-20,bus='pad',hall=-14)
def tick(t,g=-24,f=1.,p=.1): put(modal([1900*f,3600*f,5400*f],[.004,.003,.002],[1,.6,.3],.03),t,g,p,room=-14)
def tap(t,p=.1): put(add(sub(190,95,.012,.022,.08,1.4)*.8,modal([1250,2900],[.006,.004],[.7,.5],.04)),t,-9,p,room=-12)
swish(8.66,.34,-24,(.1,.1),500,2400,900); [tick(8.88+.06*i+.004*i*i,-24-.5*i,1+.03*i) for i in range(7)]
def says(t,p,w=1.): put(slam(.62*w,1.12),t,-13,p,room=-9,hall=-18); [put(relay(1.2+.1*i),t-.03+i*.018,-26,p+.05*i,room=-10) for i in range(4)]
says(9.0,-.45); says(9.5,-.45); says(10.5,.45); says(11.0,.45)
tap(9.5,-.05); PL(9.5,C5,-14,-.3,.2,bus='fx'); put(sub(300,620,.05,.09,.22,1.1),9.54,-19,-.1); swish(9.82,.46,-19,(-.1,-.8),500,3600,1200); CN(10.0,C5+12,-13,-.6,.7); put(slam(.35,1.4),10.0,-20,-.6,room=-9); swish(9.87,.3,-27,(0,0),1800,900,500)
swish(10.30,.34,-24,(.1,.1),500,2400,900); tap(11.0,.12); PL(11.0,AB5,-14,.3,.2,bus='fx'); put(sub(380,820,.05,.09,.22,1.1),11.04,-19,.1); swish(11.32,.46,-19,(.1,.8),500,3600,1200); CN(11.5,AB5+12,-13,.6,.7); put(slam(.35,1.5),11.5,-20,.6,room=-9)
swish(12.02,.8,-17,(.3,-.1),250,2600,700,.55)
tq=11.95
while tq<13.5: k=(tq-11.95)/1.55; tick(tq,-21-1.5*k,.9+.5*k,-.2+.5*((tq*13)%1)); tq+=.030+.085*k**2.4                                      # the digits turning, slower and slower
for i,t in enumerate((12.75,12.95,13.12,13.30,13.48)): put(modal([700*(1+.09*i),1650*(1+.09*i),3100],[.014,.009,.005],[1,.6,.4],.08),t,-15,-.1+.06*i,room=-10)
PL(13.5,AB5+12,-17,0,.5,-5,bus='fx'); PL(13.5,EB5+12,-20,.2,.5,-5,bus='fx'); swish(13.66,.36,-19,(-.4,.4),1200,5200,3000,.5)
says(14.5,-.2,1.35); put(slam(1.,.85),14.5,-11,room=-9,hall=-16); swish(14.42,.5,-16,(-.5,.5),250,3000,800); tap(14.62)
z=tt(.86); f=np.interp(z/.86,[0,.35,1],[0,.22,1])**1.3; zip_=vcf(R.standard_normal((len(z),2)),700+5200*f,3.2,1)*(.25+.75*f)[:,None]; tone=np.sin(TAU*np.cumsum(230+690*f)/SR)*(.2+.8*f); put(ends(zip_*.5+tone[:,None]*.16,.02,.01),15.02,-15,room=-14); [tick(15.06+.8*(1-(1-i/13)**.62),-25+.8*i,.9+.05*i,-.3+.05*i) for i in range(13)]
rt=15.0; n=0
while rt<15.86: d=S16 if rt<15.5 else S16/2; put(snare(.75),rt,-23+n*1.05,bus='drum',room=-10); rt+=d; n+=1
for t in(15.0,15.25,15.5,15.625,15.75): K(t,-9)
BS(15.0,'Eb2',.8,-15,cut=500); put(riser(1.86,float(mf(M('Eb2'))),float(mf(M('Eb5'))),1,.7),14.0,-15,hall=-12); put(back(crash(1.4)),14.46,-15)
CN(14.5,EB5+12,-22,0)

# ---------- 0:16  through the light. Time almost stops ----------
put(stab(ms('Db3 Ab3 C4 Eb4 F4 C5'),1.0,7200,900,.55,.2,sus=.6),16.0,-8,bus='drop'); put(crash(2.4),16.0,-10,bus='drop'); put(coin(float(mf(AB5+12)),1.2),16.0,-10,bus='drop'); put(coin(float(mf(C5+12)),1.2),16.0,-13,bus='drop')
put(boom(1.05,.95,2.2),16.0,-5,hall=-9); K(16.0,-4); line(16.0,-7,1.0,.12,(-.3,.3)); put(sub(120,29,.35,.75,1.5,2.),16.0,-8); put(shimmer(1.5,60,1700,8200,[float(mf(M(n)+12*o)) for n in('Db5','F5','Ab5','C6') for o in(0,1)],((0,1),(1,.05))),16.02,-13,hall=-6)
put(back(crash(1.0)),16.03,-15); put(riser(.62,110,440,1,.5),16.37,-17,hall=-14); swish(16.97,.6,-11,(0,0),160,4200,1500,.94,low=.9)
# ---------- 0:17  the whole market comes round ----------
A2=[(17,'F1',FM+' C5'),(18,'Db2',DB+' C5'),(19,'Ab1',AB),(19.5,'Eb2',EB+' Bb4')]; groove(17,20,A2,True,2,bright=5200); put(crash(2.),17,-13,hall=-16); put(boom(.6,1.15,1.2),17,-13)
for a,b,c in((17,1,FM),(18,1,DB),(19,.5,AB),(19.5,.5,EB)): put(pad(ms(c),b,((0,1400),(1,2200)),.02,.1),a,-19,bus='pad')
for i,m in enumerate((72,75,77,80,72,75,77,80,82,84)): t=17.25+.25*i; CN(t,m+12,-15,0,.28,-12); swish(t,.22,-23,(-.7,.7),700,5200,1800,.5); PL(t,m,-18,-.4 if i%2 else .4,.12,bus='fx')
swish(19.93,.66,-8,(.5,0),160,4200,500,.93,low=1.); put(riser(.5,220,1760,.8,.4),19.48,-20)

# ---------- 0:20  under water ----------
put(splash(1.2),20.0,-8,hall=-12); put(boom(.8,.8,1.8),20.0,-8,hall=-12); put(air(2.0,[(0,220),(.5,160),(1,420)],.7,[(0,1),(.4,.6),(.8,.7),(1,0)],.8),20.02,-22); put(bubbles(1.5,46,240,1100,lambda u:1-.7*u),20.05,-13,hall=-12); put(bubbles(.6,16,500,1900),21.4,-16)
A3=[(20,'F1',FM),(22,'Db2',DB+' C5'),(23,'Eb2',EB+' Bb4'),(24,'F1',FM+' C5')]; groove(20,22,A3,True,0,claps=True,bright=3600); groove(22,25,A3,True,2,bright=5200)
put(choir(ms('F3 C4 Ab4 Eb5'),1.7,.3,.4),20.1,-21,hall=-6); swish(21.98,.72,-9,(0,0),200,5200,3400,.95,low=.9); put(back(crash(.9)),21.1,-15)
put(splash(1.5),22.02,-6,hall=-12); put(crash(2.),22.0,-13,hall=-14); put(boom(.6,1.1,1.2),22.0,-12)
for a,b,c in((22,1,DB),(23,1,EB),(24,.9,FM)): put(pad(ms(c),b,((0,1400),(1,2200)),.02,.1),a,-19,bus='pad')
for i,m in enumerate((72,75,77,80,82,84,87,89,92,94)): t=22.5+.125*i; put(plop(420*2**(i/12*1.6)),t-.02,-13,-.8+.16*i,room=-11); CN(t+.03,m,-18,-.8+.16*i,.22,-11)
put(bubbles(.9,16,200,640),22.98,-17,hall=-14); swish(23.45,.9,-24,(0,0),120,420,160)                              # the headline goes under
tick(22.7,-14,.7); swish(22.7,.3,-24,(0,0),500,2200,900)
tap(24.5,.1); tick(24.5,-11,.6); put(relay(1.),24.5,-14,.1,room=-10)
g=tt(.55); put(ends(np.sin(TAU*np.cumsum(900*np.exp(-g/.26))/SR)*(1-g/.55),.01,.1),24.56,-19,hall=-10); put(splash(.8),24.74,-13,hall=-14); put(bubbles(.7,18,220,700,lambda u:1-u),24.8,-15); put(air(1.3,[(0,500),(.4,850),(1,420)],.7,[(0,0),(.35,1),(1,0)],.8,((0,-.6),(1,.6))),24.7,-23,hall=-12)
PL(25.12,EB5+12,-19,.1,.5,-3,bus='fx'); CN(25.12,EB5+12,-24,.1,.5,-3); PL(25.42,C5+12,-23,.1,.4,-3,bus='fx')

# ---------- 0:26  the sloth ----------
g=tt(.62); u=g/.62; f=float(mf(M('F1')))*2**(1.02*u**1.4); put(ends(vcf(_ if False else sum(np.sin(TAU*np.cumsum(f*k)/SR+k)/k for k in range(1,14)),200+2600*u**2,1.6)*u**1.3*.7,.05,.004),25.42,-17,room=-12); put(air(.6,[(0,400),(1,2600)],.6,[(0,0),(1,1)],.3),25.44,-24)
def twang(t,n,g=-9,d=1.6,wob=.5): x=string(M(n),d+.3,.9975,.35); q=tt(d); k=q+.0035*wob*np.exp(-q/.35)*np.sin(TAU*6.2*q)*np.minimum(1,q/.02); y=np.interp(k,np.arange(len(x))/SR,x); put(ends(y,.0005,.1),t,g,-.1,room=-10,hall=-16)
twang(26.04,'F2',-11,1.8,1.); twang(26.04,'F1',-15,1.5,.8); put(slam(.5,.8),26.04,-13,.2,room=-10)
for t,ch,r,v in((26.06,'F3 Ab3 C4 Eb4','Db2',.62),(27.0,'Eb3 G3 Bb3 D4','C2',.5),(28.0,'Db3 F3 Ab3 C4','Bb1',.42),(29.0,'Db3 G3 C4 F4','Eb2',.42)):
    for i,m in enumerate(ms(ch)): put(rhodes(m,.92,v),t+.014*i+.012,-24,bus='pad',hall=-12)
    put(string(M(r),.9,.994,.12),t+.01,-17,bus='bass'); put(sub(float(mf(M(r))),float(mf(M(r))),1,.35,.8,1.2),t+.01,-15,bus='bass')
put(string(M('Ab1'),.45,.992,.12),26.76,-20,bus='bass'); put(string(M('F1'),.45,.992,.12),27.76,-20,bus='bass'); put(string(M('E2'),.45,.992,.12),28.76,-21,bus='bass')
for t in(27.02,28.02+1.0): put(snap(),t,-19,.25,bus='drum',room=-3,hall=-9)
for t in(26.52,27.52,28.52): put(snap(.5),t+.01,-26,-.3,bus='drum',room=-3)
for i in range(13): t=26.25+i*.25; put(shaker(1,.11),t+.02,-37+(2 if i%2 else 0),.3,bus='drum')
for i,n in enumerate('Ab4 Bb4 C5 Eb5 F5 Eb5 F5 Ab5 Bb5 C6 Bb5 C6 Eb6 Ab6'.split()): put(string(M(n),.34,.985,.75),26.60+i*.0625,-12+.15*i,-.6+.07*i,room=-10,hall=-13)      # fourteen letters land on the string
for i,n in enumerate('C5 Ab4 F4'.split()): put(string(M(n),.7,.992,.4),27.5+i*.2,-15-i,-.35,room=-10,hall=-10)
swish(28.0,.6,-25,(-.5,.0),200,900,300); br=air(.95,[(0,420),(.45,900),(.55,700),(1,300)],.6,[(0,0),(.35,1),(.5,.15),(.7,.8),(1,0)],.3); br*=(.62+.38*np.sin(TAU*27*tt(.95)))[:,None]; put(br,28.08,-18,.35,room=-12)          # asleep
tick(29.0,-20,1.2,.35); tick(29.12,-23,1.4,.35)
g=tt(1.5); u=g/1.5; f=260+120*np.sin(TAU*1.1*g)*(1-u)+620*u**2.6; put(ends(np.sin(TAU*np.cumsum(f)/SR)*(.3+.7*u**2)*(.8+.2*np.sin(TAU*18*g)),.1,.01),28.0,-25,.2,hall=-10); swish(29.47,.42,-19,(-.2,.5),500,4200,1500,.92)
for f0,gg in((float(mf(AB5+12)),-10),(float(mf(AB5+12))*2.76,-19),(float(mf(EB5+12))*2,-20)): put(bell(f0,.7,2.,.6),29.5,gg,.35,hall=-6)
CN(29.5,C5+12,-15,.4,.8); twang(29.5,'Ab2',-17,.9,1.2); line(29.5,-16,.6,.3); [put(rhodes(m,.42,.7),29.5+.01*i,-22.5,bus='pad',hall=-10) for i,m in enumerate(ms('C4 Eb4 G4 Bb4 C5'))]; put(string(M('Ab1'),.45,.994,.15),29.5,-16,bus='bass')
put(back(crash(.5)),29.52,-18); swish(29.98,.34,-14,(0,0),160,2200,600,.95,low=1.)

# ---------- 0:30  behind the glass ----------
put(boom(1.,.85,2.4),30.0,-5,hall=-7); K(30.0,-5); put(modal([172,391,655,1130,1980],[.30,.22,.14,.08,.04],[1,.8,.6,.4,.3],1.2),30.0,-9,0,room=-8,hall=-7); put(slam(1.2,.7),30.0,-8,room=-8); put(crash(1.2),30.0,-24)
put(reese(M('F1'),3.92,((0,220),(.12,150),(.6,300),(1,1500)),2.),30.0,-18,bus='bass'); put(pad(ms('F3 Gb3 C4'),3.9,((0,420),(.6,700),(1,3400)),.3,.05),30.02,-25,bus='pad',hall=-8); put(air(3.9,[(0,260),(.5,420),(1,900)],.6,[(0,0),(.2,.6),(.7,.5),(1,1)],.9),30,-29)
for i in range(31): t=30.0+i*S16; put(hat(.012,1,.9),t,-38+(4 if i%4==2 else 0)+.12*i,.4 if i%2 else -.4,bus='drum')
for t in(30.75,31.0,31.75,32.0,32.75,33.0,33.25): K(t,-9.5)
for t,n in((30.5,'F2'),(30.75,'F2')): put(np.tanh(stab(ms(f'{n} C3 Gb3'),.18,2600,240,.12)*3)*.5,t,-21,bus='mus'); put(slam(.9,.78),t,-11,room=-8,hall=-14)
def ping(t,p):                                                                                                    # their messages come from the far side of the glass
    x=add(bell(660,.13,.5,.5),np.r_[np.zeros(int(.09*SR)),bell(466,.16,.5,.5)]); put(vcf(np.r_[x,np.zeros(2400)],760,.8),t,-15,p,room=-12,hall=-8); swish(t+.02,.36,-23,(p,p*.7),200,900,400); put(slam(.4,.7),t,-19,p,room=-9)
ping(31.0,-.6); ping(31.5,.6); ping(32.0,-.6)
for t,m,p in((32.42,C5,-.55),(32.67,EB5,.55),(32.92,AB5,-.45)): line(t+.14,-15,.5,.42,(p-.4,p+.4)); PL(t+.16,m,-16,p,.26,-9,bus='fx'); PL(t+.16,m+12,-17,p,.3,-8,bus='fx'); CN(t+.16,m+12,-22,p,.35)   # and the answers are the tune
put(riser(.98,87,698,1,.8),32.98,-17,hall=-14); put(crack(1.),33.5,-5,.05,room=-10,hall=-12); put(sub(150,60,.03,.12,.3,2.),33.5,-10); put(crack(1.2),33.75,-3,.0,room=-9,hall=-11); put(sub(170,50,.03,.16,.35,2.),33.75,-7); [put(crack(.35),33.5+d,-12,R.uniform(-.7,.7),room=-10) for d in(.09,.16,.33,.38,.43)]

# ---------- 0:34  out of the glass, into the day ----------
put(shatter(1.9,170),34.0,-3,hall=-13); put(boom(.95,1.05,1.8),34.0,-7,hall=-12); put(crash(2.2),34.0,-12,hall=-14)
A4=[(34,'Ab1',AB+' C5'),(34.5,'G1','G3 Bb3 Eb4 Bb4'),(35,'F1',FM+' C5'),(35.5,'Db2',DB+' C5')]; groove(34,36,A4,True,2,bright=6000)
for a,c in((34,AB),(34.5,EB),(35,FM),(35.5,DB)): put(pad(ms(c),.5,((0,2000),(1,2600)),.01,.06),a,-18,bus='pad')
for i,(t,m) in enumerate(zip((34.0,34.5,35.0,35.5),(C5,EB5,C5,AB5))): put(add(modal([420,910,1720],[.022,.014,.008],[1,.6,.4],.12),grit(.03,900,5200,.005)),t,-8,.3,room=-8); PL(t,m+12,-13,.3,.2,-9,bus='fx'); PL(t+.25,m+12+(3 if i%2 else 7),-17,-.3,.16,-9,bus='fx'); [put(slam(.4,1.2),t,-15,.3,room=-9)]
for t in(34.5,35.0,35.5): swish(t-.09,.34,-14,(.8,-.2),350,3800,1100,.62); put(ends(vcf(R.standard_normal((int(.12*SR),2)),np.linspace(1200,5200,int(.12*SR)),4.,1),.01,.01),t-.12,-21)
swish(35.86,.5,-14,(0,0),1800,2600,300,.4)
g=tt(.52); u=g/.52; roll=vcf(R.standard_normal((len(g),2)),160+240*u,1.2)*(.35+.65*np.abs(np.sin(TAU*np.cumsum(9+5*u)/SR)))[:,None]*(u**1.2)[:,None]; put(ends(roll,.02,.01)*np.stack([np.cos(np.pi/4*(2-1.2*u)),np.sin(np.pi/4*(2-1.2*u))],1)*1.4,35.48,-6); line(35.97,-10,.7,.55,(.9,-.6))

# ---------- 0:36  find our fee ----------
put(coin(float(mf(M('Eb3'))),1.5,1.,2.),36.0,-6,hall=-8); put(coin(float(mf(M('Bb3'))),1.1),36.0,-12,hall=-8); put(boom(.9,1.,1.6),36.0,-7,hall=-12); K(36.0,-5); put(slam(1.2,.8),36.0,-8,room=-8)
ST(36.0,'Eb3 G3 Bb3 Eb4 F4',.22,-13,hi=5200); BS(36.0,'Eb1',.4,-10); 
for t,p in((36.25,-.4),(36.5,-.4)): K(t,-7); put(slam(1.,.95),t,-10,p,room=-9,hall=-16); ST(t,'Eb3 G3 Bb3 Eb4 G4' if t>36.3 else 'Eb3 Ab3 Bb3 Eb4 F4',.14,-13,hi=5200); BS(t,'Eb2',.14,-11)
C_(36.5,-13); [HH(36.0+i*S16,-28) for i in range(8)]; put(snare(.6),36.75,-20,bus='drum',room=-9); put(snare(.6),36.875,-18,bus='drum',room=-9)
put(riser(.55,float(mf(M('Eb3'))),float(mf(M('Eb6'))),.9,.8),36.94,-19,hall=-16); swish(37.36,.62,-14,(.5,0),220,5600,2400,.72,low=.7); put(ends(np.sin(TAU*np.cumsum(311*2**(2.6*(tt(.55)/.55)**2))/SR)*(tt(.55)/.55)**1.5,.01,.004),36.94,-22,hall=-10)
PL(37.5,AB5+24,-20,0,.35,-6,bite=.1,bus='fx'); CN(37.5,AB5+24,-27,0,.35,-6); put(ends(np.sin(TAU*np.cumsum(500+900*tt(.12)/.12)/SR)*np.sin(np.pi*tt(.12)/.12),.005,.02),37.44,-20)          # one tenth of one percent makes one very small noise
PL(37.62,EB5+12,-22,.2,.3,-6,bus='fx')
swish(37.985,.30,-10,(0,0),200,6200,4200,.96,low=.9); put(riser(.24,440,1760,1,.4),37.76,-18)

# ---------- 0:38  the sun, the moon ----------
put(boom(.55,.8,2.),38.0,-10,hall=-9); wash=add(choir(ms('Db3 Ab3 C4 F4 Ab4 Eb5'),1.95,.03,.06),pad(ms('Db3 Ab3 C4 Eb4 F4'),1.95,((0,6500),(1,900)),.02,.06)*.9); q=np.arange(len(wash))/SR; wash=vcf(wash,curve([(0,9000),(.6,5200),(1.4,900),(2.01,130)],q,True),.8)*smooth([(0,1),(.7,.92),(1.5,.62),(1.97,.12),(2.02,0)],q)[:,None]; put(wash,38.0,-8,hall=-7)
put(air(1.6,[(0,5200),(.3,2400),(1,300)],.9,[(0,1),(.25,.45),(1,0)],.9),38.0,-14,hall=-10); mv=air(2.0,[(0,90),(.6,120),(1,60)],.6,[(0,0),(.4,.7),(.9,1),(1,0)],.4,((0,.8),(1,0))); put(mv,38.05,-9)
put(reese(M('Db2'),1.95,((0,900),(1,110)),1.4)*smooth([(0,1),(1,.2)],np.arange(int(1.95*SR))/SR/1.95)[:,None],38.0,-17,bus='pad')
put(shing(.9,.5,w=1.,p=((0,-.5),(1,-.3))),39.42,-13,hall=-4); PL(39.86,EB5+24,-19,-.3,.6,-2,bite=.1,bus='fx')
put(sub(58,31,.2,.5,1.3,1.4),40.0,-13,hall=-12)
# ---------- 0:40  everything holds its breath ----------
t=tt(2.35); hush=sum(np.sin(TAU*float(mf(m))*t*(1+d)+k)*a for k,(m,a,d) in enumerate(((AB5,.5,0),(AB5,.5,.0011),(EB5+12,.3,0),(EB5+12,.3,-.0013),(C5+12,.18,.0007)))); put(ends(hush*smooth([(0,0),(.3,.25),(.8,.7),(1,1)],t/2.35),.2,.05),40.1,-32,hall=-3)
for a,g in((41.0,-18),(41.25,-23)): put(sub(62,38,.03,.14,.4,1.5),a,g)
for t,m,p in((41.0,C5,-.14),(41.25,EB5,.14)): PL(t,m,-25,p,.30,-9,bus='fx'); put(rhodes(m,.55,.5),t,-30,p,bus='pad',hall=-11); CN(t,m+12,-33,p,.4,-9)          # "Your turn.": the first two notes of the name, left hanging
put(back(crash(1.3)),41.18,-14); put(riser(.95,float(mf(M('Db2'))),float(mf(M('Db5'))),1,.5),41.55,-17,hall=-12)
swish(42.38,.62,-11,(-.95,.95),220,4200,1400,.8); swish(42.38,.62,-11,(.95,-.95),420,5600,1800,.8)
g=tt(.5); u=(g/.5)**1.5
for a,b,p0 in((M('Ab3'),M('F4'),-.9),(M('Db5'),M('F4'),.9)): x=np.sin(TAU*np.cumsum(mf(a+(b-a)*u))/SR)+.4*np.sin(TAU*2*np.cumsum(mf(a+(b-a)*u))/SR); put(ends(pan(x,p0*(1-2*u))*(.25+.75*u)[:,None],.02,.004),42.0,-18,hall=-10)          # one rises, one falls, they meet where the strokes cross

# ---------- 0:42.5  the name ----------
put(boom(1.1,.95,2.4),42.5,-4,hall=-8); K(42.5,-4); put(crash(2.6),42.5,-10,hall=-12); put(slam(1.3,.8),42.5,-8,room=-8); put(shimmer(1.4,60,1700,8200,[float(mf(M(n)+12*o)) for n in('Db5','F5','Ab5','Eb6') for o in(0,1)],((0,1),(1,.05))),42.52,-12,hall=-6)
put(stab(ms('Db3 Ab3 Db4 Eb4 F4 Ab4'),.44,6800,900,.34,.14,sus=.6),42.5,-15,bus='mus'); BS(42.5,'Db2',.42,-9); put(sub(110,35,.12,.4,.9,2.),42.5,-9)
swish(42.98,.40,-14,(.4,-.4),300,3600,900); K(43.0,-6); C_(43.0,-14); put(stab(ms('Eb3 Bb3 Eb4 F4 G4 Bb4'),.42,6200,900,.34,.14,sus=.6),43.0,-16,bus='mus'); BS(43.0,'Eb2',.42,-9); put(slam(1.,.95),43.0,-10,.1,room=-9,hall=-14); [put(relay(1.+.1*i),42.98+i*.026,-20,-.1+.12*i,room=-9) for i in range(6)]
for t,m,p in((43.5,C5,-.25),(43.75,EB5,0),(44.0,AB5,.25)): PL(t,m,-9,p,.42,-6,bus='fx'); PL(t,m+12,-15,p,.36,-6,bus='fx'); CN(t,m+12,-19,p,.45,-7); put(slam(.45,1.1),t,-17,p,room=-9)
K(44.0,-9); BS(44.0,'Ab1',1.1,-16,cut=700,dec=.3); put(pad(ms('Ab2 Eb3 C4 Eb4 Bb4'),1.1,((0,2600),(1,800)),.02,.9),44.0,-22.0,bus='pad',hall=-8); put(choir(ms('Ab3 C4 Eb4 Ab4'),1.0,.1,.9),44.0,-24,hall=-6); put(pad(ms('Db3 Ab3 Eb4 F4'),.45,((0,3000),(1,3000)),.01,.1),42.5,-24.0,bus='pad'); put(pad(ms('Eb3 Bb3 F4 G4'),.95,((0,3000),(1,1500)),.01,.1),43.0,-25.0,bus='pad')
g=tt(.40); put(ends(np.sin(TAU*np.cumsum(2300-1500*(g/.4)**1.6)/SR)*(.2+.8*g/.4),.05,.01),44.35,-31,.3)
f0=float(mf(M('Eb7'))); x=coin(f0,.9,1.,1.4,1.25); q=np.arange(len(x))/SR; rate=13*np.maximum(0,1-q)**1.2; x*=(1-.45*np.exp(-0*q)*np.clip(1-q/1.1,0,1)*(.5+.5*np.cos(TAU*np.cumsum(rate)/SR)))[:,None]; put(x,44.75,-7,.3,hall=-6); put(coin(f0,.4,1.,1.2),45.09,-16,.3,hall=-8); put(coin(f0,.25,1.,1.),45.30,-22,.3,hall=-8); PL(44.75,AB5+12,-19,.3,.6,-6,bus='fx')

# ================= the desk =================
T=np.arange(N+PAD)/SR
duck=np.ones(N+PAD)
for t0,w in KICKS: i=int(t0*SR); n=int(.34*SR); q=np.arange(n)/SR; d=1-w*.86*np.where(q<.004,q/.004,np.exp(-np.maximum(0,q-.05)/.062)); duck[i:i+n]=np.minimum(duck[i:i+n],d[:len(duck)-i])
for k,g in dict(kick=-2.,drum=8.5,bass=2.,mus=13.,pad=10.5,drop=0,fx=-2.5,room=-2,hall=-2.5).items(): B[k]*=db(g)
D=duck[:,None]; band=B['kick']*db(0)+B['drum']+B['bass']*D+B['mus']*(.18+.82*D)+B['pad']*(.10+.90*D)
def warp(x,a,b,rate):
    """bend time between a and b"""
    i,j=int(a*SR),int(b*SR); q=np.arange(j-i)/(j-i); s=i+np.cumsum(rate(q)); o=x.copy(); idx=np.arange(len(x)); 
    for c in(0,1): o[i:j,c]=np.interp(s,idx,x[:,c])
    return o
stop=warp(band,24.5,25.12,lambda u:np.maximum(0,1-u)**1.35); i,j,k=int(24.5*SR),int(25.12*SR),int(25.70*SR); stop[i:j]*=(1-np.linspace(0,1,j-i)**4)[:,None]; stop[j:k]=0; band=stop
drop=warp(B['drop'],16.0,17.0,lambda u:np.interp(u,[0,.10,.32,.62,1],[1,1,.30,.30,1.2])); e=smooth([(0,1),(16.55,1),(17.0,.25),(17.6,0),(50,0)],T); band+=drop*e[:,None]; B['hall']+=drop*(e*db(-9))[:,None]
lp=curve([(0,20000),(19.985,20000),(20.06,330),(20.9,300),(21.45,520),(21.93,9000),(22.0,20000),(50,20000)],T,True); a,b=int(19.9*SR),int(22.1*SR); band[a:b]=vcf(band[a:b],lp[a:b],1.05); band*=smooth([(0,1),(19.99,1),(20.1,.70),(21.6,.74),(22,1),(50,1)],T)[:,None]
hp=curve([(0,18),(14.2,18),(15.86,330),(15.99,330),(16.0,18),(50,18)],T,True); a,b=int(14.1*SR),int(16.0*SR); band[a:b]=vcf(band[a:b],hp[a:b],.75,2)
gap=np.ones(N+PAD)
for a,b,f in((15.872,15.998,.006),(33.93,33.998,.006),(36.965,37.0,.01),(39.99,40.0,.01)): i,j,n=int(a*SR),int(b*SR),int(f*SR); gap[i:i+n]*=np.linspace(1,0,n); gap[i+n:j]=0
band*=gap[:,None]
B['room']+=band*0+B['drum']*db(-22); B['hall']+=(B['mus']*D*db(-21)+B['pad']*D*db(-21))
room=oaconvolve(B['room']*gap[:,None],ir(.42,.004,1.,seed=3),axes=0)[:N+PAD]; hall=oaconvolve(B['hall'],ir(2.3,.022,.85,seed=8),axes=0)[:N+PAD]; hall=flt(hall,'high',170); room=flt(room,'high',140)
hush_=smooth([(0,1),(15.86,1),(15.90,.15),(15.99,.15),(16.0,1),(33.92,1),(33.95,.2),(33.99,.2),(34.0,1),(37.3,1),(37.47,.16),(37.74,.16),(37.85,1),(50,1)],T)[:,None]
RIDE=[(0,-2),(1.9,0),(8,0),(11.9,0),(12.1,-1),(13.9,-1),(14.1,0),(16.9,0),(17,1),(19.95,1),(20.05,-1.5),(21.9,-1),(22,1),(24.5,1),(25.2,0),(25.9,-3),(29.9,-3),(29.98,-.5),(33.9,-1),(34,0),(35.9,0),(36,-1),(37.9,-1),(38,-.5),(39.9,-1.5),(41.5,-2),(42.4,-.5),(42.5,0),(44,-.5),(45,-1.5),(50,-1.5)]
ride=db(np.interp(T,*zip(*RIDE)))[:,None]                                                                     # hands on the faders, scene by scene
fx=B['fx']; mix=(band+fx+room*db(3)+hall*db(4)*hush_)*ride
parts=dict(band=band,fx=fx,room=room*db(3),hall=hall*db(4)*hush_,kick=B['kick'],drum=B['drum'],bass=B['bass']*D,mus=B['mus']*(.18+.82*D),pad=B['pad']*(.10+.90*D))
def loud(x):
    y=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0),axis=0); n=int(.4*SR); e=np.array([(y[i:i+n]**2).mean(0).sum() for i in range(0,len(y)-n,n//4)]); l=-.691+10*np.log10(e+1e-12); e=e[l>-70]; g=-.691+10*np.log10(e.mean())-10; return -.691+10*np.log10(e[-.691+10*np.log10(e)>g].mean())
def peak4(x): return np.maximum.reduce([np.abs(resample_poly(x[:,c],4,1)).reshape(-1,4).max(1) for c in(0,1)])
def master(x,target=-12.5,ceil=-1.0):
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    x=flt(x,'high',27); x=peq(x,58,-1.5,.8); x=peq(x,260,-1.5,.9); x=peq(x,1500,-1.,.7); x=shelf(x,9000,-.5,True)
    m=x.mean(1); s=(x[:,0]-x[:,1])/2; s=flt(s,'high',150); x=np.stack([m+s,m-s],1)                       # the low end stays in the middle
    x*=db(-16-loud(x)); x=squash(x,-17,1.8,.018,.16,1.5,8); g=0.
    for _ in range(4):
        y=x*db(g); y=np.where(np.abs(y)>.55,np.sign(y)*(.55+.45*np.tanh((np.abs(y)-.55)/.45*.9)),y); pk=peak4(y); r=np.minimum(1,db(ceil)/np.maximum(pk,1e-9)); n=int(.0035*SR); r=minimum_filter1d(r,2*n+1); r=uniform_filter1d(r,n); 
        o=np.empty_like(r); s_=1.; a=np.exp(-1/(.09*SR)); o=release(r,a); z=y*o[:,None]; l=loud(z[:N]); g+=target-l
        if abs(target-l)<.05: break
    return z
@nb.njit(cache=True)
def release(r,a):
    o=np.empty(len(r)); s=1.
    for i in range(len(r)): s=min(r[i],1-(1-s)*a); o[i]=s
    return o
end=np.ones(N+PAD); i=int(45.55*SR); j=N; end[i:j]=.5+.5*np.cos(np.pi*np.arange(j-i)/(j-i)); end[j:]=0
if __name__=='__main__':
    out=master(mix)*end[:,None]; out=out[:N]; sf.write(sys.argv[1],out,SR,subtype='PCM_24'); print('LUFS %.1f  true peak %.2f dB'%(loud(out),20*np.log10(peak4(out).max())))
    if len(sys.argv)>2: [sf.write(f'{sys.argv[2]}/{k}.wav',(v*end[:,None])[:N]*.5,SR) for k,v in parts.items()]
