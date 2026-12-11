p='src/App.jsx'
s=open(p).read()
old_start = s.index('      <div className="card glass-card membership-card border-glow"')
old_end = s.index('      <MemberWorkoutDietSwitcher')
new_block = '''      <div className="flip-card" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0.2, 1) 0.1s both' }}>
        <div className={lip-card-inner }>
          <div className="flip-card-front card glass-card membership-card border-glow">
            <h3 className="card-title">My Membership &amp; Zone Access</h3>
            <div className="membership-detail">
              <div className="plan-info">
                <div className="plan-name">{mock.membership_plan.find(p => p.plan_id === mock.member_membership[0].plan_id)?.plan_name}</div>
                <div className="plan-dates">{mock.member_membership[0].start_date} -&gt; {mock.member_membership[0].end_date}</div>
                <div className="plan-status"><StatusBadge value={mock.member_membership[0].mem_sub_status} /></div>
              </div>
              <div className="zone-access">
                <ZoneBadge label="Strength &amp; Olympic Lifting" />
                <ZoneBadge label="Cardio &amp; Turf Lab" />
                <ZoneBadge label="25m Indoor Lap Pool" />
                <ZoneBadge label="Mind-Body Yoga Studio" />
              </div>
            </div>
            <button className="btn-primary sm" style={{ marginTop: 12 }} onClick={() => setCardFlipped(true)}>Show Gate QR</button>
          </div>
          <div className="flip-card-back card glass-card membership-card border-glow">
            <h3 className="card-title">Member Gate QR</h3>
            <div style={{ display:'flex', justifyContent:'center', margin:'12px 0' }}>
              <svg width="140" height="140" viewBox="0 0 21 21" style={{ background:'#fff', padding:8, borderRadius:8 }}>
                {Array.from({length:21*21}).map((_,i)=> {
                  const x=i%21, y=Math.floor(i/21)
                  const on = (x*y+x+y)%3===0 || (x+y)%5===0
                  return on ? <rect key={i} x={x} y={y} width="1" height="1" fill="#000"/> : null
                })}
              </svg>
            </div>
            <div style={{ fontSize:12, textAlign:'center', color:'var(--fg-muted)' }}>#APX-2025-001</div>
            <div className="qr-scanline" />
            <div style={{ marginTop:8, textAlign:'center' }}>Access token refreshes in {30 - (new Date().getSeconds() % 30)}s</div>
            <button className="btn-ghost sm" style={{ marginTop: 12 }} onClick={() => setCardFlipped(false)}>Flip Back</button>
          </div>
        </div>
      </div>

'''
s = s[:old_start] + new_block + s[old_end:]
open(p,'w').write(s)
print('done')
