import random,re
N={}
for w in open('./nouns.txt').read().split():N.setdefault(len(w),[]).append(w.upper())
src=open('../../content-games.js').read();W5=re.search(r"WORDS5 = '([^']+)'",src)[1].split(',')
COM=set(W5)|set("ХМАРА РІЧКА КІМНА ДВЕРІ СУКНЯ ЛОЖКА КАВУН ГРУША МАЛИНА СЛИВА ДОЛЯ РАНОК ПАЛАЦ ТЕАТР ПАПІР КРАПЛЯ РУЧКА МІСТО СЕЛО ДОРОГА ПОТЯГ ПЕСИК КОТИК ЛИСИЦЯ БІЛКА СИНИЦЯ КАЧКА ГУСКА КОРОВА КОНИК ТАНОК СПІВИ РАДІО ФІЛЬМ СЦЕНА КНИЖКА БУКЕТ ТРАВА ЛИСТЯ КОРІНЬ МЕТРО ВУЛИЦЯ СТЕЖКА ПОЛЕ ГОРОД КАПЦІ ПЛЕД СВЕТР ШАФА КРІСЛО СТІЛ ЛІЖКО ПОДУШКА ВАРТА ЗУБИ РУКИ ПАЛЕЦЬ ПЛЕЧЕ ОБРАЗ ФАРБА ГОЛОС СЛОВО ДУМКА МРІЯ РАДІСТЬ СПОКІЙ ОСІНЬ ВЕСНА ЛІТО ХВИЛЯ МОРЕ ОЗЕРО КАМІНЬ ПІСОК СТІНА ДАХИ ПАРКАН КЛЮЧ ЗАМОК МІСТОК ВЕЖА КОЛЕСО ВІЗОК ЧОВЕН ВЕСЛО РИБКА КРАБИ ПАВУК ЖАБКА МУРАХА БДЖОЛА КВІТКА ТРОЯНДА ВОЛОШКА МАК ЯБЛУКО БОРЩ КАША СИРНИК МЛИН ХЛІБ БУЛКА ПЕРЕЦЬ СІЛЬ ОЛІЯ КРУПА РІПКА МОРКВА ЧАСНИК БУРЯК СУП".split())
C=[w for w in COM if len(w)==5 and w in N[5]]
def mark(g,w):
    o=[0]*len(w);r=list(w)
    for i in range(len(w)):
        if g[i]==w[i]:o[i]=2;r[i]=''
    for i in range(len(w)):
        if not o[i] and g[i] in r:o[i]=1;r[r.index(g[i])]=''
    return tuple(o)
print(len(N[5]),len(C),[w for w in W5 if w not in N[5]])
random.seed(28)
def det(w,k,lo,hi): # k спроб, єдина відповідь у словнику; серед звичних слів теж
    best=None
    for _ in range(30000):
        g=random.sample([x for x in C if x!=w],k);m=[mark(x,w) for x in g]
        gr=len({i for q in m for i in range(5) if q[i]==2});
        if gr<lo or gr>hi or any(sum(1 for z in q if z)==0 for q in m):continue
        c=[x for x in N[5] if all(mark(a,x)==b for a,b in zip(g,m))]
        # кожна спроба потрібна
        if c==[w] and all(len([x for x in N[5] if all(mark(a,x)==b for q,(a,b) in enumerate(zip(g,m)) if q!=s)])>1 for s in range(k)):
            return g,m,gr
    return None
if __name__=='__main__':
    for w,k,lo,hi in [('ШАПКА',3,1,2),('ОЛЕНЬ',3,1,2),('КОЖУХ',3,0,1),('ГОРІХ',4,0,1),('ІМБИР',3,0,1),('ПОШТА',4,0,1),('ДІДУХ',4,0,0),('ХУТРО',3,0,1),('УЗВАР',4,0,0),('ШИШКА',4,0,1)]:
        print(w,det(w,k,lo,hi))
