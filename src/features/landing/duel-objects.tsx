/* The three drawings that show what a duel is: the slip, the live race and
   the marked result. Used by the homepage and /features/duel. The people
   and marks are examples, never live data. */

export function DuelSlip() {
  return (
    <div className="dslip" aria-label="A duel slip">
    <div className="ds-h"><b>Study<span>Bond</span></b><span>Duel slip</span></div>
    <div className="ds-from">
    <svg className="av" viewBox="0 0 40 40" aria-hidden="true"><circle className="bg" cx="20" cy="20" r="20"></circle><path className="tp" d="M7 38c2-8 7-11 13-11s11 3 13 11z"></path><circle className="hd" cx="20" cy="17" r="7.5"></circle><path className="hr" d="M12.5 15.5c0-5 3.5-7.5 7.5-7.5s7.5 2.5 7.5 7.5c-2-2.5-5-3.5-7.5-3.5s-5.5 1-7.5 3.5z"></path></svg>
    <div><b>Tobi A.</b><small>Medicine · #6 this week</small></div>
    </div>
    <dl className="ds-dl">
    <dt>Paper</dt><dd>JAMB · Real past questions</dd>
    <dt>Subjects</dt><dd>Physics, Chemistry</dd>
    <dt>Length</dt><dd>80 questions · 60 min</dd>
    </dl>
    <div className="ds-tear"></div>
    <div className="ds-code"><b>R2B 7KD</b><span>Expires in 24:10</span></div>
    </div>
  );
}

export function DuelRace() {
  return (
    <div className="race" aria-label="The live race during a duel">
    <div className="race-top"><span>Question you&apos;re each on</span><span>Physics</span></div>
    <div className="lane you"><span>You</span><div className="track"><s style={{ width: "39%", background: "#c17a28" }}></s><div className="runner" style={{ left: "39%" }}><svg className="av" viewBox="0 0 40 40" aria-hidden="true"><circle className="bg" cx="20" cy="20" r="20"></circle><path className="tp" d="M7 38c2-8 7-11 13-11s11 3 13 11z"></path><circle className="hd" cx="20" cy="17" r="7.5"></circle><path className="hr" d="M12.5 15.5c0-5 3.5-7.5 7.5-7.5s7.5 2.5 7.5 7.5c-2-2.5-5-3.5-7.5-3.5s-5.5 1-7.5 3.5z"></path></svg></div></div><em>Q31</em></div>
    <div className="lane riv"><span>Ada</span><div className="track"><s style={{ width: "41%", background: "#3b82f6" }}></s><div className="runner" style={{ left: "41%" }}><span className="say">Oya!</span><svg className="av riv" viewBox="0 0 40 40" aria-hidden="true"><circle className="bg" cx="20" cy="20" r="20"></circle><path className="tp" d="M7 38c2-8 7-11 13-11s11 3 13 11z"></path><circle className="hd" cx="20" cy="17" r="7.5"></circle><path className="hr" d="M11.5 18c0-7 4-10 8.5-10s8.5 3 8.5 10c-1.5-3-4-5.5-8.5-5.5s-7 2.5-8.5 5.5z"></path></svg></div></div><em>Q33</em></div>
    <p className="coach">Ada is 2 questions ahead. Speed doesn&apos;t win a duel. Marks do.</p>
    <div className="reacts" aria-label="Reactions you can send"><span>Omo!</span><span>No shaking</span><span>Oya!</span><span>Chai!</span><span>Sharp!</span><span>Calm down</span></div>
    </div>
  );
}

export function DuelResult() {
  return (
    <div className="result" aria-label="A duel result">
    <span className="stamp">WON</span>
    <div className="res-score">
    <div className="res-side you"><span><svg className="av" viewBox="0 0 40 40" aria-hidden="true" style={{ width: "26px", height: "26px" }}><circle className="bg" cx="20" cy="20" r="20"></circle><path className="tp" d="M7 38c2-8 7-11 13-11s11 3 13 11z"></path><circle className="hd" cx="20" cy="17" r="7.5"></circle><path className="hr" d="M12.5 15.5c0-5 3.5-7.5 7.5-7.5s7.5 2.5 7.5 7.5c-2-2.5-5-3.5-7.5-3.5s-5.5 1-7.5 3.5z"></path></svg>You</span><b>57</b></div>
    <span className="res-dash">–</span>
    <div className="res-side riv"><span>Ada<svg className="av riv" viewBox="0 0 40 40" aria-hidden="true" style={{ width: "26px", height: "26px" }}><circle className="bg" cx="20" cy="20" r="20"></circle><path className="tp" d="M7 38c2-8 7-11 13-11s11 3 13 11z"></path><circle className="hd" cx="20" cy="17" r="7.5"></circle><path className="hr" d="M11.5 18c0-7 4-10 8.5-10s8.5 3 8.5 10c-1.5-3-4-5.5-8.5-5.5s-7 2.5-8.5 5.5z"></path></svg></span><b>55</b></div>
    </div>
    <div className="tug"><s style={{ left: "44%", width: "6%", background: "#c17a28" }}></s><u></u></div>
    <div className="tug-l"><span>You</span><span>Ada</span></div>
    <div className="marks">
    <div className="mk"><span>Physics</span><b className="y">31</b><i>–</i><b className="r">28</b></div>
    <div className="mk"><span>Chemistry</span><b className="y">26</b><i>–</i><b className="r">27</b></div>
    <div className="mk tot"><span>Total</span><b className="y">57</b><i>–</i><b className="r">55</b></div>
    </div>
    </div>
  );
}
