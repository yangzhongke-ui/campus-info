
# -*- coding: utf-8 -*-
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

OUT = os.path.join(os.path.dirname(__file__), '答辩PPT.pptx')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
SW, SH = prs.slide_width, prs.slide_height
BLANK = prs.slide_layouts[6]

BLUE = RGBColor(0x2F,0x6F,0xED)
NAVY = RGBColor(0x16,0x22,0x3C)
INK  = RGBColor(0x1B,0x22,0x30)
MUTED= RGBColor(0x69,0x73,0x8A)
WHITE= RGBColor(0xFF,0xFF,0xFF)
BG   = RGBColor(0xF4,0xF6,0xFB)
LINE = RGBColor(0xE3,0xE8,0xF2)
GREEN= RGBColor(0x0F,0x9D,0x58)
ORANGE=RGBColor(0xE8,0xA3,0x3D)
RED  = RGBColor(0xE0,0x57,0x4A)

def add_rect(slide,x,y,w,h,fill, line=None, radius=False):
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE, x,y,w,h)
    shp.fill.solid(); shp.fill.fore_color.rgb = fill
    if line: shp.line.color.rgb = line; shp.line.width = Pt(1)
    else: shp.line.fill.background()
    return shp

def txt(slide,text,x,y,w,h,size=18,color=INK,bold=False,align=PP_ALIGN.LEFT, font='Microsoft YaHei', anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(x,y,w,h)
    tf = tb.text_frame; tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left=Pt(2); tf.margin_right=Pt(2); tf.margin_top=Pt(2); tf.margin_bottom=Pt(2)
    lines = text.split('\n')
    for i,line in enumerate(lines):
        p = tf.paragraphs[0] if i==0 else tf.add_paragraph()
        p.text = line; p.alignment = align
        p.space_after = Pt(4)
        for r in p.runs:
            r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = color; r.font.name = font
    return tb

def bg(slide, color=BG):
    add_rect(slide,0,0,SW,SH,color)

def head(slide, title, kicker=None):
    add_rect(slide,0,0,SW,Inches(0.12),BLUE)
    txt(slide, title, Inches(0.55),Inches(0.35),Inches(10),Inches(0.6), size=28, color=NAVY, bold=True)
    if kicker:
        txt(slide, kicker, Inches(0.55),Inches(1.05),Inches(11),Inches(0.4), size=14, color=MUTED)

def footer(slide,n):
    txt(slide, '校园资讯网站  ·  课程设计答辩', Inches(0.55),Inches(7.05),Inches(6),Inches(0.3), size=10, color=MUTED)
    txt(slide, str(n), Inches(12.3),Inches(7.05),Inches(0.5),Inches(0.3), size=10, color=MUTED, align=PP_ALIGN.RIGHT)

def newslide(title=None,kicker=None):
    s = prs.slides.add_slide(BLANK)
    bg(s)
    if title: head(s,title,kicker)
    return s

def card(slide,x,y,w,h,title,body,accent=BLUE, tsize=16, bsize=13):
    add_rect(slide,x,y,w,h,WHITE,LINE,radius=True)
    add_rect(slide,x,y,Inches(0.07),h,accent)
    txt(slide,title,x+Inches(0.25),y+Inches(0.16),w-Inches(0.4),Inches(0.4),size=tsize,color=NAVY,bold=True)
    txt(slide,body,x+Inches(0.25),y+Inches(0.65),w-Inches(0.4),h-Inches(0.8),size=bsize,color=MUTED)

def pic(slide,name,x,y,w,h=None):
    path=os.path.join(ROOT,name)
    if not os.path.exists(path):
        print('MISSING', path)
        return False
    if h: slide.shapes.add_picture(path,x,y,width=w,height=h)
    else: slide.shapes.add_picture(path,x,y,width=w)
    return True

# ---------- 1 封面 ----------
s = prs.slides.add_slide(BLANK)
add_rect(s,0,0,SW,SH,NAVY)
add_rect(s,0,Inches(2.6),SW,Inches(0.06),BLUE)
txt(s,'校园资讯网站',Inches(1),Inches(1.5),Inches(11),Inches(1),size=46,color=WHITE,bold=True)
txt(s,'少排一次队 · 少绕一段路 · 少白跑一次自习室',Inches(1),Inches(2.85),Inches(11),Inches(0.6),size=22,color=RGBColor(0xBF,0xD3,0xF5))
txt(s,'课程设计答辩  |  前端网页 + 云端部署 + 实验报告',Inches(1),Inches(4.0),Inches(10),Inches(0.5),size=16,color=RGBColor(0x9F,0xB4,0xD8))
txt(s,'姓名：杨睿   学号：2026040342047   班级：软件工程2601B',Inches(1),Inches(5.4),Inches(10),Inches(0.5),size=16,color=WHITE)
txt(s,'2026 年 12 月',Inches(1),Inches(6.2),Inches(6),Inches(0.4),size=14,color=RGBColor(0x9F,0xB4,0xD8))

# ---------- 2 痛点 ----------
s = newslide('三个痛点，一个平台','校园生活里最高频、也最容易被信息不对称困住的三件事')
card(s,Inches(0.6),Inches(1.75),Inches(3.9),Inches(2.2),'① 吃饭排队',
     '只知道"哪个食堂人多"，不知道排多久、什么时候去。\n\n结果：窗口前排成长龙，隔壁食堂却空着。',RED)
card(s,Inches(4.72),Inches(1.75),Inches(3.9),Inches(2.2),'② 找不到教室',
     '教务系统只给门牌号"B307"，新生与访客不知道在哪。\n\n结果：上课前 5 分钟还在楼里绕。',ORANGE)
card(s,Inches(8.84),Inches(1.75),Inches(3.9),Inches(2.2),'③ 自习室白跑',
     '占座小程序要逐个查，没有全局视角。\n\n结果：跑过去才发现满座，其实别处有大量空位。',BLUE)
add_rect(s,Inches(0.6),Inches(4.35),Inches(12.14),Inches(1.5),WHITE,LINE,radius=True)
txt(s,'共同根因：信息不对称',Inches(0.9),Inches(4.6),Inches(4),Inches(0.5),size=20,color=NAVY,bold=True)
txt(s,'三个场景都缺"实时、可量化、能指导行动"的信息。\n本项目的解法：建一个统一的数据底座，用算法把原始数据翻译成人话建议。',
    Inches(0.9),Inches(5.15),Inches(11.3),Inches(0.7),size=14,color=MUTED)
footer(s,2)

# ---------- 3 总览 ----------
s = newslide('产品总览','一个平台，三个模块，共用一套数据底座')
add_rect(s,Inches(0.6),Inches(1.75),Inches(12.14),Inches(4.3),WHITE,LINE,radius=True)
# 三层
for i,(label,content,color) in enumerate([
  ('展示层','首页 + 吃饭 / 课表 / 自习室 三个页面',BLUE),
  ('服务层','排队反推 · 队伍预测 · 空间寻路 · 占用率聚合',GREEN),
  ('数据层','assets/data/data.json 统一字段：流水 / 课表 / 座位',ORANGE)]):
    y=Inches(2.0+i*1.25)
    add_rect(s,Inches(0.95),y,Inches(2.0),Inches(0.75),color,radius=True)
    txt(s,label,Inches(1.05),y+Inches(0.16),Inches(1.8),Inches(0.4),size=16,color=WHITE,bold=True,align=PP_ALIGN.CENTER)
    add_rect(s,Inches(3.25),y,Inches(9.0),Inches(0.75),BG,LINE,radius=True)
    txt(s,content,Inches(3.5),y+Inches(0.18),Inches(8.5),Inches(0.4),size=15,color=INK)
txt(s,'技术选型：原生 HTML / CSS / JS（无框架、无构建）+ 本地 ECharts（断网可演示）',
    Inches(0.75),Inches(6.35),Inches(12),Inches(0.4),size=14,color=BLUE,bold=True)
footer(s,3)

# ---------- 4 算法页（核心） ----------
s = newslide('核心算法：从刷卡流水反推排队人数','方法刻意做简单：只看交易笔数，不堆模型')
add_rect(s,Inches(0.6),Inches(1.7),Inches(12.14),Inches(2.0),WHITE,LINE,radius=True)
txt(s,'问题：一卡通只记录"交易完成时刻"，看不到排队',Inches(0.9),Inches(1.9),Inches(11.5),Inches(0.5),size=18,color=RED,bold=True)
txt(s,'朴素做法（完成笔数 ÷ 时间）在稳态下恒等于到达率，算出的队伍永远是 0 —— 这是错的。',
    Inches(0.9),Inches(2.45),Inches(11.5),Inches(0.4),size=14,color=MUTED)
txt(s,'解法：排队论 Little 定律的时变形式',Inches(0.9),Inches(3.0),Inches(11.5),Inches(0.5),size=18,color=BLUE,bold=True)
# 公式框
add_rect(s,Inches(0.6),Inches(4.0),Inches(12.14),Inches(1.55),NAVY,radius=True)
txt(s,'到达时刻 = 完成时刻 − svc',Inches(0.9),Inches(4.22),Inches(5),Inches(0.5),size=20,color=WHITE,bold=True)
txt(s,'排队人数 Q(t) = A(t) − C(t)',Inches(6.4),Inches(4.22),Inches(5.8),Inches(0.5),size=20,color=RGBColor(0xBF,0xD3,0xF5),bold=True)
txt(s,'svc = 相邻两次刷卡间隔的 25 分位（剔除空闲时间）',Inches(0.9),Inches(4.85),Inches(5.3),Inches(0.4),size=13,color=RGBColor(0x9F,0xB4,0xD8))
txt(s,'A(t)=累计到达  C(t)=累计完成 —— 还没被服务的人',Inches(6.4),Inches(4.85),Inches(5.8),Inches(0.4),size=13,color=RGBColor(0x9F,0xB4,0xD8))
txt(s,'按窗口分别算（食堂是各档口各排一条队），再汇总；预测用历史同期的队列变化量外推。',
    Inches(0.75),Inches(5.85),Inches(12),Inches(0.5),size=14,color=INK)
footer(s,4)

# ---------- 5 吃饭模块截图 ----------
s = newslide('模块一 · 吃饭：错峰就餐','刷卡流水 → 交易频率 → 队伍长度估算 → 错峰建议')
ok = pic(s,'view_canteen.png',Inches(0.6),Inches(1.7),Inches(7.6),Inches(4.6))
card(s,Inches(8.5),Inches(1.75),Inches(4.25),Inches(1.35),'交易频率','三窗口合计，12:00 约 15 笔/分',RED,tsize=15,bsize=12)
card(s,Inches(8.5),Inches(3.25),Inches(4.25),Inches(1.35),'平均队伍长度','12:00 峰值约 11 人/队',ORANGE,tsize=15,bsize=12)
card(s,Inches(8.5),Inches(4.75),Inches(4.25),Inches(1.35),'错峰建议','"避开 11:20-12:40 高峰"',GREEN,tsize=15,bsize=12)
txt(s,'演示技巧：拖动时间滑块到 12:00，即可看到午餐高峰',Inches(0.75),Inches(6.6),Inches(12),Inches(0.4),size=13,color=BLUE)
footer(s,5)

# ---------- 6 课表模块截图 ----------
s = newslide('模块二 · 课表：空间导航','不只给门牌号，给"怎么走"')
pic(s,'view_timetable.png',Inches(0.6),Inches(1.7),Inches(7.6),Inches(4.6))
card(s,Inches(8.5),Inches(1.75),Inches(4.25),Inches(1.3),'周×节次课表','按真实课表排布，可点格子',BLUE,tsize=15,bsize=12)
card(s,Inches(8.5),Inches(3.15),Inches(4.25),Inches(1.3),'点击课程','楼层简图 + 红色动线 + 目标教室',ORANGE,tsize=15,bsize=13)
card(s,Inches(8.5),Inches(4.55),Inches(4.25),Inches(1.3),'三维模型','嵌入教学楼模型，门牌自动定位',GREEN,tsize=15,bsize=12)
txt(s,'点击课程可切换三维模型（#room 门牌定位）与手绘简图',Inches(0.75),Inches(6.5),Inches(12),Inches(0.4),size=13,color=BLUE)
footer(s,6)

# ---------- 7 自习室截图 ----------
s = newslide('模块三 · 自习室：座位情况','把"白跑一趟"变成"一次到位"')
pic(s,'view_studyroom.png',Inches(0.6),Inches(1.7),Inches(7.6),Inches(4.6))
card(s,Inches(8.5),Inches(1.75),Inches(4.25),Inches(1.3),'全局视角','6 个自习室占用率与余座一页可见',BLUE,tsize=15,bsize=13)
card(s,Inches(8.5),Inches(3.15),Inches(4.25),Inches(1.3),'筛选推荐','按插座 / 余座 / 区域筛选',GREEN,tsize=15,bsize=13)
card(s,Inches(8.5),Inches(4.55),Inches(4.25),Inches(1.3),'关键结论','不是座位不够，是信息不对称',RED,tsize=15,bsize=13)
footer(s,7)

# ---------- 8 数据来源与隐私 ----------
s = newslide('数据来源与隐私边界','诚实说明数据现状，反而是加分项')
add_rect(s,Inches(0.6),Inches(1.75),Inches(6),Inches(3.6),WHITE,LINE,radius=True)
txt(s,'三级数据来源（按可行性）',Inches(0.85),Inches(1.95),Inches(5.5),Inches(0.5),size=18,color=NAVY,bold=True)
for i,(n,t,c) in enumerate([('1','一卡通开放接口（最优，需校方合作）',GREEN),('2','档口流水导出（Excel 即可）',ORANGE),('3','纯模拟数据（本项目采用）',BLUE)]):
    y=Inches(2.6+i*0.85)
    add_rect(s,Inches(0.9),y,Inches(0.4),Inches(0.4),c,radius=True)
    txt(s,n,Inches(0.9),y+Inches(0.03),Inches(0.4),Inches(0.35),size=14,color=WHITE,bold=True,align=PP_ALIGN.CENTER)
    txt(s,t,Inches(1.5),y+Inches(0.02),Inches(4.8),Inches(0.45),size=14,color=INK)
add_rect(s,Inches(6.9),Inches(1.75),Inches(5.85),Inches(3.6),WHITE,LINE,radius=True)
txt(s,'隐私设计',Inches(7.15),Inches(1.95),Inches(5.3),Inches(0.5),size=18,color=NAVY,bold=True)
txt(s,'只做聚合统计（食堂级 / 区域级）\n不展示个人轨迹\n不存储卡号与身份信息\n\n所有演示数据由随机模型生成，\n不含任何真实个人信息。',
    Inches(7.15),Inches(2.55),Inches(5.3),Inches(2.5),size=14,color=MUTED)
add_rect(s,Inches(0.6),Inches(5.65),Inches(12.15),Inches(0.9),RGBColor(0xFF,0xF8,0xE6),RGBColor(0xF3,0xE0,0xB3),radius=True)
txt(s,'误差来源：现金/临时卡不产生记录（采样偏差）；刷卡在完成时刻（时间截断）；不同档口速度不同（窗口异质，须按窗口分别算）—— 均已逐项处理。',
    Inches(0.85),Inches(5.85),Inches(11.7),Inches(0.6),size=13,color=RGBColor(0x8A,0x64,0x10))
footer(s,8)

# ---------- 9 验证与总结 ----------
s = newslide('测试验证与总结','可运行、可演示、可扩展')
card(s,Inches(0.6),Inches(1.75),Inches(3.9),Inches(2.2),'浏览器实测','Edge 打开四个页面，控制台零报错',GREEN,tsize=16,bsize=13)
card(s,Inches(4.72),Inches(1.75),Inches(3.9),Inches(2.2),'算法验证','Node 跑批与真实队列比对一致',BLUE,tsize=16,bsize=13)
card(s,Inches(8.84),Inches(1.75),Inches(3.9),Inches(2.2),'交互验证','切天、点课、筛选、时间滑块均正常',ORANGE,tsize=16,bsize=13)
add_rect(s,Inches(0.6),Inches(4.3),Inches(12.15),Inches(1.9),WHITE,LINE,radius=True)
txt(s,'贡献与展望',Inches(0.9),Inches(4.5),Inches(5),Inches(0.5),size=18,color=NAVY,bold=True)
txt(s,'贡献：用一卡通流水反推真实排队长度的方法，并落到错峰建议。\n展望：接入真实接口；预测加入天气/课程表特征；空间导航接三维模型。',
    Inches(0.9),Inches(5.1),Inches(11.5),Inches(0.9),size=14,color=MUTED)
footer(s,9)

# ---------- 10 结束页 ----------
s = prs.slides.add_slide(BLANK)
add_rect(s,0,0,SW,SH,NAVY)
add_rect(s,0,Inches(3.0),SW,Inches(0.06),BLUE)
txt(s,'演示结束 · 谢谢',Inches(1),Inches(2.1),Inches(11),Inches(1),size=40,color=WHITE,bold=True,align=PP_ALIGN.CENTER)
txt(s,'现场演示：点击导航进入三个模块，拖动时间滑块查看错峰建议',Inches(1),Inches(3.5),Inches(11),Inches(0.6),size=18,color=RGBColor(0xBF,0xD3,0xF5),align=PP_ALIGN.CENTER)
txt(s,'GitHub Pages 链接：见答辩现场演示',Inches(1),Inches(5.0),Inches(11),Inches(0.5),size=16,color=WHITE,align=PP_ALIGN.CENTER)

prs.save(OUT)
print('saved', OUT, os.path.getsize(OUT), 'bytes', len(prs.slides.__iter__.__self__._sldIdLst), 'slides')
