"""Re-palette an EdXponential page to the gray-and-orange product palette with Arial."""
import re,sys
p=sys.argv[1];s=open(p).read()
# fonts
s=re.sub(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\n?','',s)
s=re.sub(r'<link rel="preconnect" href="https://fonts\.gstatic\.com" crossorigin>\n?','',s)
s=re.sub(r'<link href="https://fonts\.googleapis\.com/css2[^"]*" rel="stylesheet">\n?','',s)
s=re.sub(r'\bOutfit\b,?\s*Inter,?','Arial,',s)
s=re.sub(r'\b(Outfit|Inter)\b','Arial',s)
s=s.replace('Arial,Arial','Arial').replace('Arial, Arial','Arial')
s=s.replace("font:800 1100px/1 Arial","font:700 1100px/1 Arial")
s=re.sub(r'font-weight:800','font-weight:700',s)
s=re.sub(r'font:800 ','font:700 ',s)
s=re.sub(r'letter-spacing:-\.03[0-9]*em','letter-spacing:-.02em',s)
M={'#0b0b0c':'#343a40','#0c0c0d':'#1f2328','#140600':'#17212b',
'#ff5a1f':'#f47721','#ff7a45':'#f68b45','#ff7340':'#f68b45','#d9430c':'#b9530f','#ea580c':'#f47721',
'#ffffff':'#ffffff','#f4f4f5':'#f1f3f5','#e4e4e7':'#d9dee5','#e9e9ec':'#d9dee5','#e7e7ea':'#e3e7ec',
'#55565c':'#667085','#77777f':'#667085','#8b8c93':'#8a93a3','#a3a4ab':'#b8bfca','#c9c9cf':'#cdd3db','#d6d6da':'#d9dee5',
'#151517':'#2b3035','#1c1c1f':'#2b3035','#1d1d20':'#2b3035','#26262a':'#454c54','#2a2a2e':'#4a5159','#2c2c31':'#4a5159','#3a3a40':'#5b636c','#222':'#454c54',
'#f5a300':'#f47721','#f59e0b':'#f47721','#4b8bf5':'#8a93a3','#2b6cd8':'#5b636c','#0ea5e9':'#667085','#9333ea':'#a3542a','#64748b':'#667085'}
def rep(m):
    h=m.group(0).lower();return M.get(h,m.group(0))
s=re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])',rep,s)
s=s.replace('--bg:light-dark(#ffffff,#1f2328)','--bg:light-dark(#f1f3f5,#1f2328)')
s=s.replace('--panel:light-dark(#f1f3f5,#2b3035)','--panel:light-dark(#ffffff,#2b3035)')
s=s.replace('--ink:light-dark(#343a40,','--ink:light-dark(#17212b,')
open(p,'w').write(s);print('ok',p)
