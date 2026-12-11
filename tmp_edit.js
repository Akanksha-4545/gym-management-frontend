const fs=require('fs');
const p='src/App.jsx';
let s=fs.readFileSync(p,'utf8');
const a=s.indexOf('      <div className="card glass-card membership-card border-glow"');
const b=s.indexOf('      <MemberWorkoutDietSwitcher');
console.log('indices', a, b);
fs.writeFileSync('indices.txt', a+' '+b);
"