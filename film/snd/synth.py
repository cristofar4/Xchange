# The instruments. Everything in the film's music is made here from saws, sines and noise.
import numpy as np, numba as nb
from lib import *
TAU=2*np.pi
_N=dict(C=0,Db=1,D=2,Eb=3,E=4,F=5,Gb=6,G=7,Ab=8,A=9,Bb=10,B=11)
def M(s): return _N[s[:-1]]+12*(int(s[-1])+1)                    # 'Ab4' -> 68
def mf(m): return 440*2**((np.asarray(m,float)-69)/12)
def ms(s): return [M(x) for x in s.split()]

@nb.njit(cache=True,fastmath=True)
def _saw(f,ph,sr):
    n=len(f); o=np.empty(n)
    for i in range(n):
        dt=f[i]/sr; v=2*ph-1
        if ph<dt: x=ph/dt; v-=x+x-x*x-1
        elif ph>1-dt: x=(ph-1)/dt; v-=x*x+x+x+1
        o[i]=v; ph+=dt
        if ph>=1: ph-=1
    return o
@nb.njit(cache=True,fastmath=True)
def _svf(x,fc,q,mode,sr):
    n=len(x); o=np.empty(n); a=b=0.; k=1/q
    for i in range(n):
        g=np.tan(np.pi*min(fc[i],sr*.45)/sr); a1=1/(1+g*(g+k)); a2=g*a1; a3=g*a2; v3=x[i]-b; v1=a1*a+a2*v3; v2=b+a2*a+a3*v3; a=2*v1-a; b=2*v2-b
        o[i]=v2 if mode==0 else (v1*k if mode==1 else x[i]-k*v1-v2)
    return o
def vcf(x,fc,q=.8,mode=0):
    """a filter whose cutoff moves; mode 0 low-pass, 1 band-pass, 2 high-pass"""
    fc=np.broadcast_to(np.asarray(fc,float),(len(x),)).copy()
    if x.ndim==1: return _svf(np.ascontiguousarray(x),fc,q,mode,SR)
    return np.stack([_svf(np.ascontiguousarray(x[:,c]),fc,q,mode,SR) for c in(0,1)],1)
@nb.njit(cache=True,fastmath=True)
def _string(n,per,damp,ex):
    m=int(per); fr=per-m; buf=np.zeros(m+2); 
    for i in range(m+2): buf[i]=ex[i%len(ex)]
    o=np.empty(n); p=0; L=m+2; last=0.
    for i in range(n):
        a=buf[(p+1)%L]; b=buf[(p+2)%L]; y=a*(1-fr)+b*fr if False else a*fr+b*(1-fr); z=damp*(.5*y+.5*last); last=y; o[i]=buf[p]; buf[p]=z; p=(p+1)%L
    return o
def string(m,d,damp=.996,bright=.5):
    """a plucked string"""
    f=float(mf(m)); per=SR/f; r=R.standard_normal(int(per)+4); r=flt(np.r_[r,r],'low',400+9000*bright)[len(r):]; r-=r.mean(); x=_string(int(d*SR),per-.5,damp,r/np.max(np.abs(r))); return ends(x,.0008,.05)
def saws(m,n,det=.11,v=5,wide=1.,glide=None):
    o=np.zeros((n,2)); g=np.ones(n) if glide is None else glide
    for k in range(v):
        u=k/(v-1)*2-1 if v>1 else 0; x=_saw(float(mf(m+u*det))*g,float(R.random()),float(SR)); p=(-1 if k%2 else 1)*abs(u)*wide; a=(p+1)*np.pi/4; o[:,0]+=x*np.cos(a); o[:,1]+=x*np.sin(a)
    return o/np.sqrt(v)
def stab(notes,d=.2,hi=5200,lo=420,dec=.13,rel=.10,q=.9,det=.12,v=5,wide=1.,sus=.3,at=.002):
    n=int((d+rel)*SR); t=np.arange(n)/SR; o=sum(saws(m,n,det,v,wide) for m in notes)/np.sqrt(len(notes)); o=vcf(o,lo+(hi-lo)*np.exp(-t/dec),q); e=np.minimum(1,t/at)*np.where(t<d,1,np.exp(-(t-d)/(rel*.28)))*(sus+(1-sus)*np.exp(-t/(dec*1.7))); return ends(o*e[:,None]*.62,.0005,.01)
def pad(notes,d,cut=((0,350),(1,900)),a=.5,r=.6,det=.13,v=5,q=.7):
    n=int((d+r)*SR); t=np.arange(n)/SR; o=sum(saws(m,n,det,v) for m in notes)/np.sqrt(len(notes)); o=vcf(o,curve(cut,t/d,True),q); e=np.clip(t/a,0,1); e=e*e*(3-2*e)*np.where(t<d,1,.5+.5*np.cos(np.pi*np.clip((t-d)/r,0,1))); return o*e[:,None]*.6
def choir(notes,d,a=.5,r=.7,vow=((520,1.),(980,.6),(2700,.22)),breath=.05):
    """saws through three mouth shapes: somewhere between voices and air"""
    n=int((d+r)*SR); t=np.arange(n)/SR; vib=1+.0035*np.sin(TAU*5.1*t+R.random()*6)*np.clip(t/.6,0,1); o=sum(saws(m,n,.10,6,1.,vib) for m in notes)/np.sqrt(len(notes)); o+=R.standard_normal((n,2))*breath; y=sum(vcf(o,f,5.5,1)*g for f,g in vow); e=np.clip(t/a,0,1); e=e*e*(3-2*e)*np.where(t<d,1,.5+.5*np.cos(np.pi*np.clip((t-d)/r,0,1))); return y*e[:,None]*1.1
def pluck(m,dec=.16,idx=2.6,ratio=2.,d=None,bite=.3):
    f=float(mf(m)); t=tt(d or dec*5); x=np.sin(TAU*f*t+idx*np.exp(-t/(dec*.32))*np.sin(TAU*f*ratio*t))*np.exp(-t/dec)+bite*np.sin(TAU*f*3.01*t)*np.exp(-t/(dec*.22)); return ends(x*.7,.0012,.02)
def rhodes(m,d=1.4,vel=.6):
    f=float(mf(m)); t=tt(d+.25); b=np.sin(TAU*f*t+vel*1.5*np.exp(-t/.7)*np.sin(TAU*f*t))+.22*np.sin(TAU*2*f*t)*np.exp(-t/.5); k=np.sin(TAU*f*7.02*t)*np.exp(-t/.035)*.24*vel; e=np.exp(-t/(1.5*(220/f)**.3))*np.where(t<d,1,np.exp(-(t-d)/.05)); x=np.tanh((b+k)*e*.9)*.8; w=.5+.5*np.sin(TAU*4.4*t); return ends(np.stack([x*(.78+.22*w),x*(1-.22*w)],1),.002,.03)
def bass(m,d,cut=1100,dec=.07,drv=2.4,body=.55,rel=.03,glide=None):
    n=int((d+rel)*SR); t=np.arange(n)/SR; f=np.full(n,float(mf(m))); 
    if glide: f*=2**(glide*np.exp(-t/.03)/12)
    ph=np.cumsum(f)/SR; s=np.sin(TAU*ph); y=_saw(f,.25,float(SR))+_saw(f*1.004,.6,float(SR)); y=vcf(y*.6,140+cut*np.exp(-t/dec),1.3); x=np.tanh((s*.95+y*body)*drv)/np.tanh(drv); e=np.minimum(1,t/.003)*np.where(t<d,1,np.exp(-(t-d)/(rel*.3))); return ends(x*e,.001,.004)
def reese(m,d,cut=((0,300),(1,700)),drv=1.6):
    n=int(d*SR); t=np.arange(n)/SR; o=saws(m,n,.22,5,.8)+.6*saws(m+12,n,.18,3,1.); o=vcf(o,curve(cut,t/d,True),1.1); s=np.sin(TAU*float(mf(m))*t); return ends(np.tanh((o*.8+s[:,None]*.7)*drv)*.7,.01,.03)

# ---- drums ----
def kick(w=1.,f=46.,dec=.17):
    t=tt(.42); p=f+(210-f)*np.exp(-t/.013)+58*np.exp(-t/.055); x=np.sin(TAU*np.cumsum(p)/SR)*np.exp(-t/dec); x=np.tanh(x*2.6*w)/np.tanh(2.6); c=grit(.012,1800,9000,.0025)*.9; return ends(add(x,c,grit(.03,200,1200,.006)*.35),.0004,.04)
def clap(w=1.):
    o=np.zeros((int(.32*SR),2))
    for c in(0,1):
        for dt,g in((0,.6),(.0105,.75),(.0215,.85),(.032,1.)):
            i=int((dt+R.uniform(0,.0008))*SR); x=flt(flt(R.standard_normal(int(.2*SR)),'high',750),'low',6800); x=peq(x,1350,8,1.1); e=np.exp(-tt(.2)/(.0065 if dt<.03 else .062)); o[i:i+len(x),c]+=(x*e*g)[:len(o)-i]
    b=modal([188,335],[.055,.03],[.8,.35],.2); return ends(add(o*.33,np.stack([b,b],1)*.35)*w,.0003,.03)
def snare(w=1.): x=add(modal([196,331,512],[.07,.045,.02],[1.,.5,.25],.25)*.8,grit(.22,1500,10500,.055)*1.5); return ends(np.tanh(x*1.4)*w*.75,.0004,.02)
_H=(2053.,3067.,3694.,5223.,5403.,7999.)
def hat(dec=.03,g=1.,tone=1.):
    d=max(.06,dec*5); t=tt(d); x=sum(np.sign(np.sin(TAU*f*tone*t+k)) for k,f in enumerate(_H))/6+.7*R.standard_normal(len(t)); x=flt(x,'high',7200,4); return ends(x*np.exp(-t/dec)*g*.75,.0004,.008)
def shaker(g=1.,d=.09): t=tt(d); u=t/d; x=flt(flt(R.standard_normal(len(t)),'high',4800),'low',11500); return ends(x*np.sin(np.pi*u**.55)**2*g*.55,.001,.01)
def snap(w=1.):
    x=np.r_[grit(.006,1200,6000,.002)*.5,np.zeros(int(.007*SR)),grit(.10,1500,5200,.012)*1.4]; return add(x,np.r_[np.zeros(int(.013*SR)),modal([1720,2580],[.018,.012],[.5,.35],.09)])*w
def crash(d=2.2,w=1.):
    t=tt(d); o=np.zeros((len(t),2))
    for c in(0,1):
        x=R.standard_normal(len(t))*.8
        for f in np.random.default_rng(3+c).uniform(2600,12500,34): x+=.34*np.sin(TAU*f*t+R.random()*6)*np.exp(-t/R.uniform(.25,1.1))
        o[:,c]=flt(x,'high',2400)
    e=.55*np.exp(-t/.10)+.45*np.exp(-t/(d*.30)); return ends(o*e[:,None]*.32*w,.001,.2)

# ---- things you can hold ----
PLATE=((1,1,1),(1.73,.42,.62),(2.33,.8,.75),(3.91,.38,.42),(4.11,.55,.5),(6.30,.42,.34),(6.71,.24,.26),(7.34,.16,.2))   # how a real metal disc rings
def coin(f,dec=.6,w=1.,hit=1.,d=None):
    d=d or min(3.2,dec*4.5); t=tt(d); o=np.zeros((len(t),2))
    for r,a,q in PLATE:
        if f*r>17000: continue
        for c in(0,1): s=1+(.0022+.0016*R.random())*(1 if c else -1); o[:,c]+=a*(np.sin(TAU*f*r*t+R.random())+.55*np.sin(TAU*f*r*s*t))*np.exp(-t/(dec*q))
    o*=.26; k=grit(.012,3000,14000,.0018)*.9*hit; return ends(add(o,k)*w,.0004,.05)
def shing(d=.9,peak=.35,lo=1500,hi=9500,n=26,w=1.,p=((0,-.7),(1,.7))):
    """the line: a thin stroke of light going past"""
    t=tt(d); u=t/d; o=np.zeros((len(t),2)); r=np.random.default_rng(21)
    for i in range(n):
        f=lo*(hi/lo)**r.random(); e=np.where(u<peak,(np.clip(u/peak,0,1))**(2.2+2*r.random()),np.exp(-(u-peak)*d/(.05+.22*r.random()))); x=np.sin(TAU*f*t*(1+.004*r.standard_normal())+r.random()*6)*e*r.uniform(.3,1); o+=pan(x,r.uniform(-1,1))
    o*=.10; a=air(d,[(0,900),(peak,8200),(1,2600)],.55,[(0,0),(peak*.6,.18),(peak,1),(min(.97,peak+.18),.25),(1,0)],.4)*.8; z=(smooth(p,u)+1)*np.pi/4; return ends((o+a)*np.stack([np.cos(z),np.sin(z)],1)*np.sqrt(2)*w,.004,.05)
def plop(f=520,w=1.): t=tt(.13); p=f*(1+1.5*np.clip(t/.055,0,1)**1.6); return ends(np.sin(TAU*np.cumsum(p)/SR)*np.exp(-t/.028)*np.minimum(1,t/.003)*w,.001,.02)
def bubbles(d,n,lo=260,hi=1300,shape=lambda u:1):
    o=np.zeros((int(d*SR)+SR,2))
    for _ in range(n): u=R.random(); x=pan(plop(lo*(hi/lo)**R.random(),R.uniform(.15,.7)*shape(u)),R.uniform(-.9,.9)); i=int(u*d*SR); o[i:i+len(x)]+=x
    return o
def splash(d=1.4,w=1.):
    a=air(d,[(0,900),(.06,3800),(.4,2400),(1,1100)],1.1,[(0,.2),(.05,1),(.22,.42),(.6,.12),(1,0)],.95); b=air(d,[(0,150),(.1,320),(1,140)],.7,[(0,.1),(.05,1),(.3,.35),(1,0)],.4); return (a*1.1+b*1.3+bubbles(d*.8,40,500,2600,lambda u:.5*(1-u))[:len(a)])*w
def shatter(d=1.9,n=150,w=1.):
    o=np.zeros((int((d+.6)*SR),2)); r=R
    for i in range(n):
        u=r.random()**2.3; f=1700*(7.5)**r.random(); q=r.uniform(.02,.16)*(1 if u<.1 else 1.5); x=modal([f,f*1.51,f*2.27,f*3.1],[q,q*.7,q*.5,q*.3],[1,.6,.45,.3],q*5,.0006); x=pan(x,r.uniform(-1,1))*r.uniform(.15,1)*(1-u*.62); i0=int(u*d*SR); x=x[:len(o)-i0]; o[i0:i0+len(x)]+=x
    b=grit(.5,1800,15000,.05)*2.6; c=grit(.9,3200,14000,.2)*.75; o=add(o*.24,pan(b,-.2)*.55,pan(c,.25)); return ends(o*w,.0003,.1)
def crack(w=1.):
    o=np.zeros((int(.5*SR),2)); t0=0
    for i in range(16): x=pan(add(grit(.02,1600,13000,.0022),modal([2300*R.uniform(.7,1.7),4700*R.uniform(.8,1.3)],[.012,.007],[.6,.4],.06)),R.uniform(-.8,.8))*(1 if i==0 else R.uniform(.15,.6)); k=int(t0*SR); o[k:k+len(x)]+=x[:len(o)-k]; t0+=R.exponential(.013)
    return ends(o*w*1.1,.0003,.05)
