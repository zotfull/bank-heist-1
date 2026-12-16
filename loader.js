// Loads the 3D models first, then starts the game (js/game.js).
// If a model fails to load, the game falls back to its built-in shapes.
(function () {
  var FILES = {
    'weapons/pistol': 'assets/weapons/pistol.glb',
    'weapons/assault-rifle': 'assets/weapons/assault-rifle.glb',
    'weapons/submachine-gun': 'assets/weapons/submachine-gun.glb',
    'weapons/revolver': 'assets/weapons/revolver.glb',
    'weapons/shotgun': 'assets/weapons/shotgun.glb',
    'weapons/sniper-rifle': 'assets/weapons/sniper-rifle.glb',
    'vehicles/car': 'assets/city1/car.glb',
    'vehicles/sports': 'assets/city1/sports-car.glb',
    'vehicles/suv': 'assets/city1/suv.glb',
    'vehicles/van': 'assets/city1/van.glb',
    'vehicles/police': 'assets/city1/police-car.glb',
    'props/tree': 'assets/city1/tree.glb'
  };
  window.GLBS = {};
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;background:#05080e;color:#fff;display:flex;align-items:center;justify-content:center;font:18px sans-serif;z-index:999';
  box.textContent = 'Загрузка моделей…';
  document.body.appendChild(box);
  var keys = Object.keys(FILES), done = 0;
  var loader = new THREE.GLTFLoader();
  Promise.all(keys.map(function (k) {
    return new Promise(function (res) {
      loader.load(FILES[k], function (g) { GLBS[k] = g.scene; res(); },
        undefined, function (e) { console.warn('Не загрузилась модель', k, e); res(); });
    }).then(function () {
      done++;
      box.textContent = 'Загрузка моделей… ' + Math.round(done / keys.length * 100) + '%';
    });
  })).then(function () {
    var s = document.createElement('script');
    s.src = 'js/game.js';
    s.onload = function () { box.remove(); };
    s.onerror = function () { box.textContent = 'Не удалось загрузить игру'; };
    document.body.appendChild(s);
  });
})();
