const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('lotto/web/static/weekly.html','utf8');
const elements = {count:{value:'5'}};
const document = {getElementById(id) {
  assert.ok(html.includes('id="'+id+'"'));
  return elements[id] ??= {};
}};
const ctx = vm.createContext({document});
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
assert.match(elements.odds.textContent,/0\.0144%/);
assert.match(elements.annual.textContent,/260,000원.*0\.7442%/);
assert.equal(elements.games.innerHTML.match(/class="row"/g).length,5);
const plainRows = elements.games.innerHTML.replaceAll(/<[^>]+>/g,'').split('\n');
for (const row of plainRows) assert.match(row, /^[A-E]( \d{1,2}){6}$/);
assert.match(elements.split.textContent,/2등 약 271,502분의 1.*3등 약 7,145분의 1/);
for(let t=0;t<1000;t++){
  elements.refresh.onclick();
  const rows = vm.runInContext('games',ctx);
  assert.equal(rows.length,20);
  rows.forEach((row,i)=>{
    assert.equal(row.length,6);
    assert.ok(row.every((v,j)=>Number.isInteger(v) && v>=1 && v<=45 && (!j||v>row[j-1])));
    for(const other of rows.slice(0,i))
      assert.ok(row.filter(n=>other.includes(n)).length <= (i<7 ? 0 : 1));
  });
}
const firstFive = elements.games.innerHTML;
for(const n of [1,2,3,4,5,10,20]){
  elements.count.value = String(n);
  elements.count.onchange();
  assert.ok(n<5 ? firstFive.startsWith(elements.games.innerHTML) : elements.games.innerHTML.startsWith(firstFive));
  assert.equal(elements.games.innerHTML.match(/class="row"/g).length,n);
  assert.ok(elements.annual.textContent.includes(((1-(1-234*n/8145060)**52)*100).toFixed(4)+'%'));
}
