"""Generate Sculta-Pipe model. All dimensions except the illustrated M.2 format are visual estimates, unsuitable for fabrication."""
import math,random
from pathlib import Path
random.seed(77)
src=['# AGV 2A | assembly study in mm, Z up. Visual estimates, not a fabrication drawing.']
colors={'al':'b8bfc7','edge':'dae2ec','inox':'949da9','steel':'697483','anthracite':'303742','rubber':'15191f','matte':'212630','black':'080d16','port':'131820','gray':'495362','white':'e9e9e2','gold':'d6a34e','blue':'1054cb','aqua':'2fb8e1','pcb':'077457','trace':'3a9f80','darkpcb':'193630','tape':'ffbf16','amber':'ff772b','red':'c62835','green':'40d676','led':'96fcff','screen':'a6d9fd','violet':'655cba','strap':'3d444c','bios':'ffcb28','paper':'e0e9f1','pole':'687990','usb':'2277d9','film':'93b7d5','board':'0c1119','motor':'525961'}
count=0
def fmt(x):
 if isinstance(x,(tuple,list)):return '('+','.join(map(fmt,x))+')'
 return str(round(x,5)) if isinstance(x,float) else str(x)
def put(shape,pos,m,rot=None,name=None):
 global count
 count+=1
 name=name or 'm'+str(count)
 col=[int(colors[m][i:i+2],16)/255 for i in (0,2,4)]
 metal=.57 if m in ('al','inox','edge','gold','pole','steel') else .17 if m in ('anthracite','gray','motor') else 0
 rough=.32 if m in ('blue','gold','film','screen','inox','pcb') else .46 if metal else .64
 ext=',alpha=0.32,double_sided=true' if m=='film' else ''
 s=name+' = '+shape
 if rot:s+=' | rot'+fmt(rot)
 if pos:s+=' | move'+fmt(pos)
 if group.startswith('Control/Computer'):s+=' | rot(180,0,0) | move(0,0,159)'
 src.append(s+f' | mat("{m}",color={fmt(col)},metallic={metal},roughness={rough}{ext}) | group("{group}")')
def box(pos,dim,m,b=0,rot=None,n=None):
 put('box'+fmt(dim)+(f' | bevel(vertical,{b},4)' if b else ''),pos,m,rot,n)
def cy(p,r,h,m,rot=None,seg=24,n=None):
 put(f'cyl({r},{h},segs={seg})',p,m,rot,n)
def pipe(p,r,ri,h,m,rot=None):
 put(f'pipe({r},{ri},{h})',p,m,rot)
def cable(pts,r,m):
 put("tube(bezier(["+",".join(map(fmt,pts))+f"],segs=18),r={r},segs=8)",None,m)
def screw(x,y,z,r=2.55):
 cy((x,y,z),r,1.2,'inox');cy((x,y,z+.68),r*.78,.26,'edge')
 for a in [0,90]:box((x,y,z+.85),(r*1.1,r*.27,.14),'black',rot=(0,0,a))
def extr(shape,z,h,m,holes=[],name=None):
 put(f'extrude2d({shape},{z},{z+h},holes=['+','.join(holes)+'])',None,m,name=name)
def rect(w,d,x=0,y=0,r=1):return f'rect2d({w},{d},at=({x},{y}),r={r},segs=4)'
def circ(r,x,y):return f'circle2d({r},at=({x},{y}),segs=32)'
def switch(t):
 global group
 group=t;src.append('\n# '+t)
S=(-1,1)
# Notched metal plates and base wheel apertures
def deck(z,base=False):
 pts=[]
 for k in range(8):
  a=k*math.pi/4
  for x,y in [(51,126),(44,126),(39,131),(-39,131),(-44,126),(-51,126)]:
   pts.append(fmt((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a))))
 holes=[]
 for s in S:
  holes.append(rect(23,4,0,s*124))
  if base:holes.extend([circ(26,0,s*91),rect(26,89,s*111,0,1.5)])
  else:holes.append(rect(5,85,s*123,0))
  for t in S:holes.append(circ(2.45,s*80,t*80))
 extr('['+','.join(pts)+']',z,2.2,'al',holes,'plate'+str(z))
 for s in S:
  for t in S:screw(s*80,t*80,z+3,3.1)
switch('Chassis')
deck(14,True)
for s in S:
 for t in S:
  cy((s*80,t*80,57),2.6,82,'edge')
  for z in [18,96]:cy((s*80,t*80,z),4.7,3,'inox',seg=6)
  cy((s*48,t*89,34),3,36,'inox')
 box((0,s*91,31),(31,30,3),'steel',3)
 cy((0,s*91,26),13,6,'motor')
 for t in S:box((t*6,s*91,17),(2,13,17),'inox')
 cy((0,s*91,11),11,10,'rubber',(0,90,0));cy((0,s*91,11),3,16,'edge',(0,90,0))
 # Gear reducer, tread and spokes
 cy((s*51,0,39),13,63,'motor',(0,90,0))
 box((s*88,0,40),(13,65,34),'inox',2)
 for t in S:
  cy((s*88,t*25,66),3.5,30,'al')
  for j in range(5):put('torus(5.2,0.96,segs=14,rings=6)',(s*88,t*25,58+4*j),'steel')
 pipe((s*111,0,39),38,28,19,'rubber',(0,90,0))
 pipe((s*111,0,39),29.6,27.6,16,'matte',(0,90,0))
 cy((s*111,0,39),9,18,'black',(0,90,0));cy((s*121,0,39),5.1,3.8,'inox',(0,90,0),6)
 for j in range(48):
  a=j*math.pi/24
  for t in S:box((s*111+4.65*t,38*math.cos(a),39+38*math.sin(a)),(8.7,2.2,2.9),'matte',rot=(7.5*j,0,t*12))
  if j%4==0:box((s*114,17*math.cos(a),39+17*math.sin(a)),(8,22,3),'matte',rot=(7.5*j,0,0))
# support and electrical harness
box((0,-67,52),(153,98,3),'film',5)
box((0,65,55),(155,94,3),'film',4)
box((0,89,80),(118,36,2),'pcb',2)
for t in S:
 box((34*t,102,76),(27,11,7),'black',1)
 cy((t*52,91,68),2.9,24,'white')
 for j,c in enumerate(['red','black','aqua','green','tape','white']):
  x=t*(24+3.8*j)
  cable([(x,107,73),(x,132,31),(x*2,80,26),(t*72,32,46)],1.53,c)
switch('Chassis/Cradle')
# Two mating patches sit between the transparent shelf and pack.
colors.update({'hooks':'12161d','loops':'20232a'})
switch('Chassis/HookPad')
box((0,-88,53.91),(38,25,.82),'hooks',.65)
switch('Chassis/Cradle')
box((0,-120,56),(147,3,74),'film',1)
box((-58,-123,70),(15,7,21),'black',1)
box((-58,-127,70),(12,2,16),'anthracite',1,rot=(9,0,0))
cy((57,-124,71),7,8,'inox',(90,0,0));cy((57,-129,71),5.6,2.5,'black',(90,0,0));cy((57,-130,71),1.2,2,'edge',(90,0,0))
# Panel jack and its red/black extension stay on the machine.
switch('Chassis/ChargeInput')
cy((57,-117,71),6,4,'steel',(90,0,0),6)
cy((57,-112.5,71),4.6,7,'rubber',(90,0,0))
for j,m in enumerate(['red','black']):
 x=55.5+3*j
 cable([(x,-110,71),(x-5-3*j,-101,74),(x+13+3*j,-106,80),(x+4,-96,79)],1.12,m)
cy((61,-94,79),3.75,9,'rubber',(90,0,0))
for i in range(4):cy((61,-90.7-i*2,79),4.1,1,'black',(90,0,0))
cy((61,-81,79),4.95,18,'matte',(90,0,0),8)
cy((61,-73,79),5.2,2,'black',(90,0,0))
pipe((61,-67.8,79),2.66,1.18,8.4,'inox',(90,0,0))
pipe((61,-63.7,79),2.67,1.18,.4,'black',(90,0,0))
# Visible details from IMG_9358 and IMG_9350. No internal cell configuration inferred.
colors.update({'band':'133c86','label':'23af92','blue':'0549b8'})
def pack(y,z):
 put('box(86,84,34) | bevel(all,4.8,6)',(0,y,z),'blue',name='BlueWrap')
 for j in range(4):
  box(((j-1.5)*19.6,y,z+16.73),(19.56,75,.66),'blue',2.5)
 box((0,y+1,z+17.24),(67,31,.28),'band',1.65,n='PackBadge')
 box((0,y+1,z+17.46),(66.8,17,.18),'label',.65)
def barrel(x,y,z):
 cy((x,y+13,z),3.3,10,'matte',(90,0,0))
 for j in range(3):cy((x,y+16-j*2.7,z),3.78,1.22,'black',(90,0,0))
 pipe((x,y,z),5.4,3.2,20,'rubber',(90,0,0))
 pipe((x,y-9.6,z),3.35,2.8,.86,'inox',(90,0,0))
 cy((x,y-4,z),.95,10,'steel',(90,0,0))
switch('Chassis/Battery')
pack(-70,72)
box((0,-88,54.66),(38,25,.68),'loops',.65)
# Movable DC female connector. Its flexible black wire is swept in the viewer.
switch('Chassis/Battery/ChargeFemale')
barrel(61,-62,79)
for i in range(3):cy((61,-54-i*1.85,79),5.68,1,'black',(90,0,0))
switch('Chassis/Battery')
for j,m in enumerate(['red','black']):
 cable([(-40,-35+j*3,81),(-65,-30+j*3,81),(-54,-18+j*2,82),(-30+j*4,-17,82)],1.14,m)
switch('Chassis/Battery/Plugs')
box((-28,-13,82),(10,12,7),'white',.9)
box((-28,-11,86),(5,8,1.33),'paper',.5)
for t in S:
 box((-28+t*2,-6.97,82),(3,.22,3.7),'steel')
 box((-28+t*2,-6.8,82),(1.85,.2,2.5),'port')
switch('Chassis/Sockets')
box((-28,-1.35,82),(13,11,9),'white',1)
switch('Radar')
deck(99)
for s in S:
 for t in S:cy((s*80,t*80,116),2.45,30,'edge')
for r,z,h,m in [(25,103,3,'black'),(21.5,108,8,'matte'),(20,115,7,'black'),(18.8,122,7,'rubber'),(17.4,126,1,'anthracite')]:cy((0,0,z),r,h,m,seg=48)
for j in range(8):
 a=j*math.pi/4
 box((117*math.sin(a),117*math.cos(a),91),(96,3,11),'gray',rot=(0,0,-45*j))
 for i in range(6):
  dx=(i-2.5)*16
  for r,h,m in [(119,5.5,'white'),(120,4,'led')]:
   box((r*math.sin(a)+dx*math.cos(a),r*math.cos(a)-dx*math.sin(a),91),(h,1.3,h),m,rot=(0,0,-45*j))
switch('Control')
deck(132)
for s in S:
 for t in S:cy((s*80,t*80,159),2.65,50,'edge')
# T6-N100 defined bottom-up on a bench then flipped to fit under the interaction deck.
switch('Control/Computer/Housing')
box((0,0,-20.6),(118,111,3.2),'anthracite',5)
box((-41.5,40,-22.3),(18,18,.3),'usb',1,n='IntelSticker')
for t in S:
 box((t*57.5,0,-.5),(3,107,41),'anthracite',1)
 box((0,t*54,-.5),(114,3,41),'anthracite',1)
 for j in range(22):
  x=-40+j*3.8
  box((t*59.05,x,-9.5),(.26,2.18,11.3),'black')
  for k in range(4):box((t*59.1,x+(k%2)*1.7,2+3.3*k),(.25,2.04,2.04),'black',rot=(45,0,0))
 for u in S:
  cy((t*53,u*50,1),3.75,38,'matte')
  pipe((t*53,u*50,19.3),2.1,1.32,1.45,'gold')
# USB side and display/network side
for j in range(4):
 x=-30+17*j
 box((x,-55.77,-6),(14,.68,7.3),'inox',.22)
 box((x,-56.15,-6),(12.8,.2,6.1),'black')
 box((x,-56.36,-7.4),(11,.5,1.7),'usb' if j==0 else 'gray')
for x,r,m in [(-46,3.4,'black'),(36,6.4,'port'),(36,5.4,'gray'),(48,.9,'black')]:
 cy((x,-56.3,-6),r,1.45 if m=='gray' else 1,m,(90,0,0))
for x,w,h in [(43,15,6),(21,18,7),(-12,16,12),(-31,16,12)]:
 box((x,55.8,-5),(w,1,h),'edge',.4)
 box((x,56.5,-5),(w-1.6,.8,h-1.6),'black')
 if h>10:
  for j in range(8):box((x-5+j*1.4,57,-8),(.45,.28,2.2),'gold')
  for j in S:box((x+j*5.5,57,-1.2),(1.9,.24,1.2),'green')
 else:box((x,57,-5),(w-4,.3,.9),'gray')
pipe((-48,56,-5),4.4,3.3,3,'black',(90,0,0))
switch('Control/Computer/Board')
box((0,0,8),(96,92,1.6),'pcb',3)
for i in range(75):
 x=random.uniform(-41,42);y=random.uniform(-40,14)
 box((x,y,8.85),(random.uniform(.8,10),.21,.08),'trace')
 box((x,y,9.1),(1.35,.8,.63),random.choice(['edge','gold','darkpcb','paper']))
for x,y,w in [(-32,8,10),(-16,-5,6),(3,14,13),(12,-14,5),(-36,-27,7),(-6,-33,4)]:
 box((x,y,9.9),(w,w,2),'matte',.6)
 for t in S:
  for j in range(8):box((x+t*w/2,y+(j-3.5)*w/9,9.6),(1.4,w/16,1.02),'inox')
for y in [15,-2]:box((-48,y,11),(9,14,5),'black',.85)
for t in S:
 for u in S:screw(t*39,u*38,9.4,2.28)
cy((30,-5,11),10,4,'bios')
for j,m in enumerate(['red','black']):cable([(24,-1,12),(-5,2,13),(14,-22-j*3,11),(35,-34+j*2,12)],.77,m)
box((36,-34,10.8),(5,6,3.8),'white')
box((-36.5,28,11.2),(5.3,25,4.7),'motor',1)
box((-33.75,28,11.2),(.24,22.7,2.25),'black')
cy((42,28,9.9),2.65,2.3,'gold')
cable([(47,-28,10),(51,9,13),(49,25,14),(44.6,30,12)],.49,'black')
switch('Control/Computer/Drive')
# plate axis along X, insertion edge left, retainer right
extr('rect2d(77,22,at=(3.5,28),r=0.45) | cut2d(circle2d(1.83,at=(42,28))) | cut2d(rect2d(6,1.1,at=(-35,21.46)))',11,1.02,'board',name='M2')
for j in range(31):
 if j!=5:box((-34.65,18.25+.642*j,11.55),(4.1,.34,1.06),'gold')
for i in range(4):box((-21+16.4*i,28,12.59),(14.4,17,1.1),'black',.65)
box((4.9,28,13.21),(64,17.8,.17),'matte',.5,n='NVMeLabel')
for j in range(5):box((-30,19.8+3*j,12.56),(2.1,1.14,1),'inox')
switch('Control/Computer/Lock')
cy((42,28,11),1.26,4.05,'steel')
screw(42,28,13.33,2.74)
switch('Control/Computer/Lid')
extr(rect(117.7,110.9,0,0,4.8),20,1.7,'anthracite',[circ(1.8,53*x,50*y) for x in S for y in S]+[circ(1.6,14*x,45) for x in S],'ServiceLid')
box((0,-32,21.86),(53,34,.28),'paper',1.7,n='MachineLabel')
for x in S:
 for y in S:pipe((53*x,50*y,22.1),5.2,2.7,.73,'rubber')
for x in S:
 for y in S:
  switch('Control/Computer/CaseBolts/Bolt'+str((x+1)+(y+1)//2))
  cy((53*x,50*y,19.25),1.28,5.6,'inox')
  screw(53*x,50*y,22.46,2.52)
switch('Control/Harness')
for i,m in enumerate(['white','black']):
 x=i*17-30
 box((x,60,165),(13,9,6.6),m,1)
 cable([(x,63,165),(x,87,165),(x,92,173),(0,88,180)],1.87,m)
switch('Interface')
deck(184)
extr(rect(232,112,0,0,5),186.3,3.8,'rubber')
extr(rect(232,112,0,0,5),190.1,13,'rubber',[rect(226,106,0,0,3)],'Tray')
box((0,89,187.2),(39,54,2),'steel',2)
box((0,89,188.4),(34,47,.75),'black',1)
box((0,89,188.92),(32,43,.41),'screen',1)
for t in S:
 cy((t*88,68,193.2),9.1,14,'white')
 cy((t*88,68,199),9.25,.55,'al')
 cy((t*81,-80,190),3.8,6,'inox')
for x,r in [(0,12),(46,17)]:
 cy((x,-90,188.2),r,4,'inox')
 cy((x,-90,190.55),r-1.9,.95,'black')
 cy((x,-90,191.3),r-4,.76,'matte')
pipe((0,-90,192),9.2,8,.76,'green')
for i in range(26):
 a=math.pi*2*i/26
 cy((46+13*math.cos(a),-90+13*math.sin(a),191.8),1.38,.7,'green' if i<10 else 'tape' if i<18 else 'red',seg=10)
box((-66,-89,186.7),(17,17,.64),'usb',1)
put('cyl(9,.7,segs=3)',(-46,-89,186.75),'tape',(0,0,90))
Path(__file__).with_name('AGV-2A.sculta').write_text('\n'.join(src)+'\n')
print(count,'components')


src=['# 18650 pack | detached, both leads extended for inspection. Approximate geometry.']
count=0
switch('BatteryDetail')
pack(0,0)
for i,m in enumerate(['black','red']):
 cable([(-40,34+i*2.6,9),(-74,26+i*3,6),(-110,44+i*3,10),(-149,48+i*3.5,7)],1.08,m)
box((-153,49.75,7),(12,10,7.4),'white',1)
box((-155,49.75,11.25),(7,5,1.32),'paper',.45)
for i in S:
 box((-159.1,49.75+1.95*i,7),(1,2.5,3.7),'steel')
 box((-159.64,49.75+1.95*i,7),(.18,1.5,2.46),'black')
cable([(-41,32,6),(-103,11,8),(-120,-7,6),(-120,-38,6)],2.05,'rubber')
barrel(-120,-55,6)
Path(__file__).with_name('Battery18650.sculta').write_text('\n'.join(src)+'\n')
print(count,'battery detail components')
