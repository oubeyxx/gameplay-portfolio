(() => {
  "use strict";

  const width = 860;
  const height = 500;

  function drawChamber(ctx, sockets, opening) {
    const project = ([x, y, z]) => [
      Math.round(350 + 39 * x - 36 * y),
      Math.round(171 + 16 * x + 16 * y - 29 * z)
    ];

    function shape(points, fill, stroke, weight = 1) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      if (fill) {
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.lineWidth = weight;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    }

    function draw(points, fill, stroke, weight) {
      shape(points.map(project), fill, stroke, weight);
    }

    function top(x, y, w, d, z, fill) {
      draw([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]], fill);
    }

    function box(x, y, z, w, d, h, colors) {
      const a = x + w, b = y + d, c = z + h;
      draw([[x,b,z],[a,b,z],[a,b,c],[x,b,c]], colors[1]);
      draw([[a,y,z],[a,b,z],[a,b,c],[a,y,c]], colors[2]);
      top(x, y, w, d, c, colors[0]);
    }

    function wall(points, y, fill, stroke, weight) {
      draw(points.map(([x,z]) => [x,y,z]), fill, stroke, weight);
    }

    function floorLine(path, fill, weight, z = .065) {
      draw(path.map(([x,y]) => [x,y,z]), null, fill, weight);
    }

    function glow(x, y, radius, rgb, strength) {
      const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
      gradient.addColorStop(0, "rgba(" + rgb + "," + strength + ")");
      gradient.addColorStop(.32, "rgba(" + rgb + "," + strength * .42 + ")");
      gradient.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";
    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, "#242032");
    sky.addColorStop(.63, "#201a2b");
    sky.addColorStop(1, "#15121c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Fine axonometric grid recedes beneath the floating cutaway.
    ctx.save();
    ctx.globalAlpha = .54;
    for (let i = -24; i < 33; i++) {
      draw([[i,-24,-1.15],[i,33,-1.15]], null, "#3a3344", 1);
      draw([[-24,i,-1.15],[33,i,-1.15]], null, "#3a3344", 1);
    }
    ctx.restore();
    for (const [x,y] of [[1,10],[13,4],[-3,0],[4,-5],[-2,6],[11,10]]) {
      const [dx,dy] = project([x,y,-1.15]);
      shape([[dx-4,dy],[dx+4,dy]], null, "#61556d");
      shape([[dx,dy-4],[dx,dy+4]], null, "#61556d");
    }
    draw([[-.2,-.1,-.85],[11.6,-.1,-.85],[11.6,8.05,-.85],[-.2,8.05,-.85]], "#15121ccc");

    const darkSteel = ["#534960","#302c3b","#211f2b"];
    const midSteel = ["#89799a","#51465f","#393343"];
    const violet = ["#a290b3","#60526e","#443b52"];
    const deepViolet = ["#766784","#44394f","#302a3a"];
    const lightTrim = ["#b6a4c5","#746783","#4b4259"];
    const deck = ["#4d4659","#312c39","#27232f"];

    // Exposed foundation, spars, and the narrow side ventilation band.
    box(.15,.15,-.83,10.7,7.55,.38, darkSteel);
    box(0,0,-.49,11,7.8,.49, deck);
    for (let col = .3; col < 11; col += .58) {
      wall([[col,-.35],[col+.25,-.35],[col+.39,-.16],[col+.13,-.16]], 7.81, "#191721");
    }
    for (let side = .35; side < 7.6; side += .68) {
      draw([[11.01,side,-.34],[11.01,side+.34,-.34],[11.01,side+.34,-.14],[11.01,side,-.14]], "#17151e");
    }

    // Modular floor plates with recessed seams and a grated central walkway.
    const plates = ["#4b4358","#5a4e64","#51465d","#5d5068","#51495b","#5c5064"];
    for (let x = 0; x < 11; x++) {
      for (let y = 0; y < 8; y++) {
        const d = Math.min(.965, 7.8 - y - .035);
        if (d <= 0) continue;
        top(x+.025,y+.025,.95,d,.012,plates[(x*13+y*7+x*y)%plates.length]);
        floorLine([[x+.04,y+d],[x+.04,y+.04],[x+.91,y+.04]], "#82718b", .85, .018);
      }
    }
    top(4.56,.8,2.91,6.83,.035,"#3c3545");
    for (let y = .87; y < 7.5; y += .44) {
      top(4.64,y,2.74,.30,.04,"#51495a");
      for (let x = 4.77; x < 7.25; x += .34) {
        top(x,y+.055,.17,.10,.045,"#302b36");
      }
    }
    // Light spilling from the rear fixture breaks across the plate seams.
    draw([[.45,.7,.05],[3.23,.7,.05],[5.35,3.3,.05],[4.7,4.12,.05],[1.56,3.11,.05]], "rgba(196,170,231,.11)");
    draw([[.49,.7,.05],[3.03,.7,.05],[4.54,2.43,.05],[1.28,1.96,.05]], "rgba(205,184,242,.08)");
    draw([[8.15,.63,.05],[10.85,.63,.05],[10.85,3.38,.05],[9.13,2.82,.05]], "rgba(21,18,32,.31)");
    for (const [x,y] of [[2.20,5.78],[8.88,5.78]]) {
      draw([[x-.40,y-.30,.05],[x+.43,y-.35,.05],[x+1.47,y+.91,.05],[x+.68,y+1.13,.05]], "rgba(20,16,28,.38)");
      draw([[x-.45,y-.34,.05],[x+.40,y-.34,.05],[x+.78,y+.48,.05],[x+.02,y+.81,.05]], "rgba(22,17,28,.24)");
    }

    // Two independent conduits remain visible while dormant.
    const runs = [
      [[2.2,5.78],[2.2,4.3],[3.55,4.3],[3.55,1.18],[4.14,1.18]],
      [[8.88,5.78],[8.88,4.25],[8.12,4.25],[8.12,1.18],[7.83,1.18]]
    ];
    runs.forEach((points, i) => {
      floorLine(points, "#2c2735", 8);
      floorLine(points, sockets[i] ? "#d3fa8c" : "#8f9e6a", sockets[i] ? 3.3 : 2.3);
      const [x,y] = points[0];
      floorLine([[x,y],[x,y-.68]], sockets[i] ? "#e5ffb8" : "#c5eb7e", 3.1);
    });
    floorLine([[.4,7.44],[4.18,7.44]], "#a499b0", 2);
    floorLine([[7.84,7.44],[10.61,7.44],[10.61,5.25]], "#a499b0", 2);
    for (let x = 4.82; x < 7.30; x += .45) {
      draw([[x,7.23,.06],[x+.15,7.23,.06],[x+.38,7.57,.06],[x+.23,7.57,.06]], "#c3c98e");
    }

    // Rear wall: exposed fascia, narrow upper light, cabinets and buttresses.
    box(-.04,-.12,0,10.95,.55,3.54, deepViolet);
    box(-.09,-.17,3.47,11.03,.7,.19, violet);
    for (let x = .12; x < 10.78; x += 1.36) {
      wall([[x,.28],[x+1.18,.28],[x+1.18,2.70],[x+.98,3.12],[x,3.12]], .445, "#584c65");
      wall([[x+.10,.44],[x+.98,.44],[x+.98,.65],[x+.10,.65]], .452, "#362e40");
      wall([[x+.12,2.89],[x+.75,2.89]], .46, null, "#8c7b9d", 2);
      box(x+.99,.45,0,.11,.11,2.66,darkSteel);
    }
    box(.30,.46,2.22,2.6,.17,.31,darkSteel);
    wall([[.44,2.31],[2.74,2.31]],.64,null,"#e5ceff",4);
    for (const x of [.7,1.31,1.92,2.54]) {
      wall([[x,2.25],[x,2.45]],.645,null,"#695b76",2);
    }
    box(8.77,.43,.43,1.51,.30,1.51, darkSteel);
    wall([[8.93,.68],[10.13,.68],[10.13,1.75],[8.93,1.75]], .735, "#342e3f");
    for (let x=9.04;x<10.01;x+=.20) {
      wall([[x,.81],[x,1.58]],.743,null,"#746480",2);
    }
    box(8.97,.48,2.24,1.11,.12,.13,lightTrim);
    box(9.80,.45,1.03,.72,.23,.43,midSteel);
    wall([[9.91,1.16],[10.35,1.16],[10.35,1.36],[9.91,1.36]],.695,"#2b3329");
    wall([[9.98,1.26],[10.23,1.26]],.7,null,"#d0ee92",2);

    // Left return wall has a stepped roofline to keep the relays in view.
    box(-.03,.46,0,.51,5.34,2.16, deepViolet);
    box(-.10,.43,2.12,.65,5.45,.18, violet);
    box(-.03,5.76,0,.51,1.95,.95, deepViolet);
    box(-.10,5.74,.90,.65,2.02,.19, violet);
    for (let y = .85; y < 5.65; y += 1.08) {
      box(.47,y,.13,.12,.15,1.85,midSteel);
      draw([[.49,y+.25,1.63],[.49,y+.75,1.63]],null,"#a28ab1",2);
    }
    box(.5,1.44,.38,.19,2.14,.89,darkSteel);
    for (let y=1.59;y<3.48;y+=.26) {
      draw([[.70,y,.54],[.70,y,.98]],null,"#786584",2);
    }
    // Paired utility pipes and junction collars along the return wall.
    for (const z of [1.42,1.62]) {
      box(.57,.78,z,.11,3.55,.11,midSteel);
      for (const y of [1.06,2.16,3.24,4.14]) {
        box(.55,y,z-.04,.16,.10,.18,lightTrim);
      }
    }

    // Chamfered door surround. The two moving leaves clip to the opening.
    const arch = [[3.3,0],[3.3,3.27],[4.40,4.42],[7.56,4.42],[8.61,3.30],[8.61,0]];
    const rim = [[3.76,0],[3.76,3.02],[4.57,3.89],[7.39,3.89],[8.16,3.03],[8.16,0]];
    const portal = [[4.03,0],[4.03,2.88],[4.69,3.60],[7.27,3.60],[7.91,2.88],[7.91,0]];
    wall(arch,.85,"#55495f");
    for (let i=0;i<arch.length-1;i++) {
      const [ax,az]=arch[i], [bx,bz]=arch[i+1];
      draw([[ax,.47,az],[bx,.47,bz],[bx,.85,bz],[ax,.85,az]], i===2 ? "#ab93bb" : "#887497");
    }
    wall(arch,.87,"#81708e");
    wall(rim,.89,"#44394f");
    wall(portal,.91,"#211c2c");
    wall([[4.18,.01],[4.18,2.79],[4.78,3.43],[7.16,3.43],[7.75,2.80],[7.75,.01]],.92,null,"#b5c986",4);
    ctx.save();
    const mask=portal.map(([x,z])=>project([x,.92,z]));
    shape(mask,"#282330");
    ctx.clip();
    wall([[4.66,.22],[4.66,2.55],[5.03,3.01],[6.86,3.01],[7.31,2.54],[7.31,.22]],.93,null,"#647449",2);
    floorLine([[4.24,1],[7.77,1]], "#69794d", 3);
    const split = opening*1.94;
    for (const [edge, sign] of [[5.96-split,-1],[6.01+split,1]]) {
      const outer=edge+sign*2.13;
      wall([[outer,-.02],[edge,-.02],[edge,3.68],[outer,3.68]],.94,sign<0?"#62546e":"#52465e");
      const pts = [[edge+sign*.17,.20],[edge+sign*.17,2.64],[edge+sign*.74,3.21],[edge+sign*1.68,3.21]];
      wall(pts,.955,null,"#342c3d",4);
      wall(pts.map(([x,z])=>[x+sign*.06,z+.055]),.96,null,"#8b769b",2);
      wall([[edge+sign*.27,.42],[edge+sign*.60,.42],[edge+sign*1.50,1.31],[edge+sign*1.50,1.63]],.96,null,"#453a50",3);
      wall([[edge+sign*.17,2.51],[edge+sign*.66,2.98]],.972,null,"#d5e5a5",3);
      wall([[edge+sign*.07,.20],[edge+sign*.07,2.56]],.972,null,"#93839f",1);
    }
    ctx.restore();
    // Foreground feet, header sign, violet work lamps and directional markers.
    box(3.16,.61,0,.61,.73,.36, midSteel);
    box(8.14,.62,0,.62,.73,.36, midSteel);
    wall([[3.51,.36],[3.51,3.11],[4.50,4.18],[7.44,4.18],[8.40,3.12],[8.40,.36]],.90,null,"#a490b2",2);
    wall([[3.73,3.31],[4.38,4.02]],.92,null,"#eddbff",4);
    wall([[7.58,4.01],[8.21,3.31]],.92,null,"#eddbff",4);
    box(5.25,.57,3.95,1.49,.38,.26,darkSteel);
    wall([[5.46,4.06],[6.51,4.06]],.96,null,(sockets[0]&&sockets[1])?"#d5fc94":"#ab98b6",3);
    for (const x of [3.45,8.36]) {
      wall([[x,.83],[x+.17,.83],[x+.17,1.84],[x,1.84]],.91,"#403648");
      for (let z=.94;z<1.75;z+=.2) {
        wall([[x+.03,z],[x+.14,z+.09]],.925,null,"#af9bb9",2);
      }
    }

    // Compact generators use faceted collars and visible luminous cores.
    function relay(cx, cy, active, label) {
      top(cx-.54,cy-.40,1.46,1.13,.06,"#40394b");
      box(cx-.53,cy-.53,.07,1.06,1.06,.17, darkSteel);
      box(cx-.41,cy-.41,.24,.82,.82,.20, midSteel);
      const octagon = (radius, z) => [[-.50,-1],[.50,-1],[1,-.50],[1,.50],[.50,1],[-.50,1],[-1,.50],[-1,-.50]]
        .map(([dx,dy])=>[cx+dx*radius,cy+dy*radius,z]);
      function collar(r1,z1,r2,z2,colors) {
        const base=octagon(r1,z1), cap=octagon(r2,z2);
        const faces=[0,7,6,1,2,5,3,4];
        for (const i of faces) {
          const j=(i+1)%8;
          draw([base[i],base[j],cap[j],cap[i]],colors[i]);
        }
        draw(cap,colors[8]);
      }
      const metal=["#5d5168","#574c64","#51465e","#675970","#776781","#64556d","#4d4457","#554b60","#ac98b6"];
      const light=active?["#d6ff7f","#dcff9c","#a9e363","#b6ef75","#edffbb","#bcf17e","#9ccf5d","#d2ff8a","#e6ffb6"]:
        ["#a0bd60","#b2d677","#85a350","#b0d96c","#ddfb9c","#a6cd70","#789b48","#c3e784","#d3ec97"];
      collar(.43,.44,.35,.58,metal);
      collar(.26,.58,.26,1.34,light);
      for (const [dx,dy] of [[.25,.12],[-.12,.25],[.13,-.25]]) {
        box(cx+dx-.028,cy+dy-.028,.55,.056,.056,.84,darkSteel);
      }
      collar(.34,1.34,.44,1.49,metal);
      collar(.44,1.49,.34,1.60,metal);
      draw(octagon(.23,1.61),active?"#dafea1":"#84758f");
      const [px,py]=project([cx,cy,1.04]);
      glow(px, py, active ? 52 : 36, "199,246,120", active ? .34 : .22);
      const [tx,ty]=project([cx+.72,cy+.73,.08]);
      ctx.fillStyle="#292330";
      ctx.fillRect(tx-11,ty-9,22,18);
      ctx.strokeStyle=active?"#c9ec99":"#95869e";
      ctx.lineWidth=1;ctx.strokeRect(tx-10.5,ty-8.5,21,17);
      ctx.fillStyle=active?"#dcffad":"#e9dff0";
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.font="bold 13px monospace";
      ctx.fillText(label,tx,ty+.5);
    }
    relay(2.20,5.78,sockets[0],"A");
    relay(8.88,5.78,sockets[1],"B");
    if (opening > 0) {
      const [gx,gy]=project([6.00,.90,1.12]);
      glow(gx,gy,55,"182,241,113",.09*opening);
    }
  }

  class GateScene extends HTMLElement {
    connectedCallback() {
      if (this.canvas) return;
      this.innerHTML = '<div class="gate-stage"><canvas width="860" height="500" role="img" aria-label="Isometric cutaway of a relay chamber with two charge sockets and a sealed bulkhead."></canvas></div>' +
        '<div class="gate-controls"><div class="gate-buttons" role="group" aria-label="Gate controls">' +
        '<button type="button" data-gate-action="0">Charge A</button><button type="button" data-gate-action="1">Charge B</button><button type="button" data-gate-action="reset">Reset</button></div>' +
        '<span class="gate-status"><span class="gate-lights" aria-hidden="true"><i></i><i></i></span><span class="gate-status-text"></span></span></div>' +
        '<span class="gate-announcement" role="status" aria-atomic="true"></span>';
      this.canvas = this.querySelector("canvas");
      this.ctx = this.canvas.getContext("2d");
      this.sockets = [false, false];
      this.opening = 0;
      this.frame = 0;
      this.addEventListener("click", (event) => {
        const control = event.target.closest("[data-gate-action]");
        if (control && this.contains(control)) this.activate(control.dataset.gateAction);
      });
      this.refresh();
      this.render();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      if (this.sockets) {
        this.opening = this.sockets.every(Boolean) ? 1 : 0;
        this.render();
      }
    }

    activate(action) {
      if (action === "reset") {
        this.sockets = [false, false];
        this.announce("Reset. Both sockets are empty and the gate is locked.");
      } else {
        const index = Number(action);
        const label = index === 0 ? "A" : "B";
        if (this.sockets[index]) {
          this.announce("Socket " + label + " was already charged. " + this.statusText() + ".");
          return;
        }
        this.sockets[index] = true;
        this.announce("Socket " + label + " charged. " + this.statusText() + ".");
      }
      this.refresh();
      this.moveDoor(this.sockets.every(Boolean) ? 1 : 0);
    }

    statusText() {
      const count = this.sockets.filter(Boolean).length;
      return count === 2 ? "2/2 · Gate open" : count + "/2 · Gate locked";
    }

    announce(message) {
      this.querySelector(".gate-announcement").textContent = message;
    }

    refresh() {
      this.querySelector(".gate-status-text").textContent = this.statusText();
      this.querySelectorAll(".gate-lights i").forEach((bar, i) => {
        bar.dataset.on = String(this.sockets[i]);
      });
      this.querySelectorAll("button[data-gate-action]").forEach((button, i) => {
        if (i < 2) button.dataset.touched = String(this.sockets[i]);
      });
      const detail = this.sockets.every(Boolean) ? "The bulkhead is open." :
        "The bulkhead is sealed. " + this.sockets.filter(Boolean).length + " of two sockets charged.";
      this.canvas.setAttribute("aria-label", "Isometric cutaway of a relay chamber. " + detail);
    }

    moveDoor(destination) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      if (this.opening === destination || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.opening = destination;
        this.render();
        return;
      }
      const start = performance.now();
      const previous = this.opening;
      const step = (now) => {
        const t = Math.min(1,(now-start)/460);
        const eased = t*t*(3-2*t);
        this.opening = previous + (destination-previous)*eased;
        this.render();
        this.frame = t < 1 ? requestAnimationFrame(step) : 0;
      };
      this.frame = requestAnimationFrame(step);
    }

    render() {
      if (this.ctx) drawChamber(this.ctx, this.sockets, this.opening);
    }
  }

  if (!customElements.get("gate-scene")) customElements.define("gate-scene", GateScene);
})();
