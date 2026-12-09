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

# Colorful, repository-local technology badges.
from html import escape
badges = [('react','React 19','#61DAFB'), ('typescript','TypeScript','#3178C6'), ('gsap','GSAP Motion','#88CE02'), ('tailwind','Tailwind CSS','#38BDF8'), ('express','Express API','#FFC928'), ('zustand','Zustand State','#C084FC')]
for filename, text, color in badges:
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="36" viewBox="0 0 160 36"><rect width="160" height="36" rx="9" fill="#211A17"/><rect width="5" height="36" rx="2" fill="{color}"/><circle cx="22" cy="18" r="5" fill="{color}"/><text x="37" y="23" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="{color}">{escape(text)}</text></svg>'
    (out/f'badge-{filename}.svg').write_text(svg, encoding='utf-8')

# Animated color typography and a moving golden accent.
frames=[]
font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 30)
words=[('FIRE', '#FF7849'), ('STEAM', '#72DDEB'), ('FLAVOUR', '#FFC928'), ('MOTION', '#E7A7FF')]
for frame in range(48):
    im=Image.new('RGB',(960,100),'#1B0D0B'); d=ImageDraw.Draw(im)
    for i,(word,color) in enumerate(words):
        x=120+i*240; y=42+5*math.sin(frame*math.tau/48+i*0.7)
        d.text((x,y),word,font=font,fill=color,anchor='mm')
        d.text((x,73),['WOK HEAT','BAMBOO CRAFT','MADE TO SHARE','BUILT TO MOVE'][i],font=label,fill='#C2AEA2',anchor='mm')
    x=frame*960/48
    d.line((0,96,960,96),fill='#512131',width=2)
    for offset in [-960,0,960]:
        d.line((x+offset,96,x+offset+100,96),fill='#FFC928',width=3)
    frames.append(im)
frames[0].save(out/'wok-motion.gif',save_all=True,append_images=frames[1:],duration=65,loop=0,optimize=True)
