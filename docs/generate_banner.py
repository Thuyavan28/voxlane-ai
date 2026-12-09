from PIL import Image, ImageDraw, ImageFont
import math
from pathlib import Path
out = Path(__file__).parent
bold = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 62)
small = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 18)
label = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 14)
frames=[]
for frame in range(60):
    im=Image.new('RGB',(960,320),'#65051F'); d=ImageDraw.Draw(im)
    d.text((48,52),'THE WOK',font=bold,fill='#FFF8E7')
    d.text((52,130),'FIRE. STEAM. A LITTLE THEATRE.',font=label,fill='#FFC928')
    d.text((52,177),'A cinematic kitchen, built for the web.',font=small,fill='#E6D9CB')
    d.line((52,228,440,228),fill='#AD5367',width=1)
    d.text((52,251),'REACT  /  TYPESCRIPT  /  GSAP  /  EXPRESS',font=label,fill='#FFC928')
    cx,cy=754,160
    d.ellipse((cx-139,cy-139,cx+139,cy+139),fill='#D9C29A')
    d.ellipse((cx-130,cy-130,cx+130,cy+130),fill='#F0E2C5')
    d.ellipse((cx-48,cy-48,cx+48,cy+48),outline='#B78B60',width=1)
    d.text((cx,cy),'THE WOK',font=label,fill='#65051F',anchor='mm')
    for i in range(8):
        a=i*math.tau/8+frame*math.tau/60
        x,y=cx+92*math.cos(a),cy+92*math.sin(a)
        d.ellipse((x-26,y-24,x+28,y+30),fill='#BDA480')
        d.ellipse((x-27,y-27,x+27,y+27),fill='#FFFFFF')
        d.ellipse((x-21,y-21,x+21,y+21),fill=['#D78035','#9E4624','#C79849'][i%3])
        for j in range(3):
            b=j*math.tau/3+i
            xx,yy=x+10*math.cos(b),y+10*math.sin(b)
            d.ellipse((xx-5,yy-5,xx+5,yy+5),fill='#F6DC94')
            d.line((xx-3,yy+3,xx+4,yy-4),fill='#56813A',width=3)
    frames.append(im)
frames[0].save(out/'wok-orbit.gif',save_all=True,append_images=frames[1:],duration=65,loop=0,optimize=True)
print('Created',out/'wok-orbit.gif')
