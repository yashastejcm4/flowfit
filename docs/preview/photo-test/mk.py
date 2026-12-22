s=open('/home/claude/flowfit/src/js/29a-food.js').read();i=s.index('const FOOD_PROMPT=`');j=s.index("/* the person's own foods (per 100 g",i)
open('index.html','w').write(open('tpl.html').read().replace('/*APP*/',s[i:j].replace('</script','<\\/script')))
