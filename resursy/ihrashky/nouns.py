import pymorphy3,re,collections
m=pymorphy3.MorphAnalyzer(lang='uk');W=set();ok=re.compile("^[абвгґдеєжзиіїйклмнопрстуфхцчшщьюя]{4,7}$")
for w,t,n,p,_ in m.dictionary.iter_known_words():
    if not ok.match(w):continue
    s=str(t)
    if s.startswith('NOUN') and 'nomn' in s and not re.search('Surn|Name|Patr|Geox|Abbr|Orgn|prop',s) and (n==w or 'plur' in s):W.add(w)
print(len(W),collections.Counter(map(len,W)));open('nouns.txt','w').write('\n'.join(sorted(W)))
