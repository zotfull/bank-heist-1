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
    'props/tree': 'assets/city1/tree.glb',
    'people/adventurer': 'assets/city1/adventurer.glb',
    'people/man': 'assets/city1/man.glb',
    'people/woman': 'assets/city1/animated-woman.glb',
    'central/big-1':'assets/central-city/big-1.glb',
    'central/big-2':'assets/central-city/big-2.glb',
    'central/big-3':'assets/central-city/big-3.glb',
    'central/sky-1':'assets/central-city/sky-1.glb',
    'central/sky-2':'assets/central-city/sky-2.glb',
    'central/sky-3':'assets/central-city/sky-3.glb',
    'central/shop-1':'assets/central-city/shop-1.glb',
    'central/shop-2':'assets/central-city/shop-2.glb',
    'ring/ring-1':'assets/outer-city/ring-1.glb',
    'ring/ring-2':'assets/outer-city/ring-2.glb',
    'ring/ring-3':'assets/outer-city/ring-3.glb',
    'ring/ring-4':'assets/outer-city/ring-4.glb',
    'ring/ring-5':'assets/outer-city/ring-5.glb',
    'ring/ring-6':'assets/outer-city/ring-6.glb',
    'ring/ring-7':'assets/outer-city/ring-7.glb',
    'sub/farm':'assets/suburbs/farm.glb',
    'sub/burunduk':'assets/suburbs/house-burunduk.glb',
    'sub/q1':'assets/suburbs/house-q1.glb',
    'sub/q2':'assets/suburbs/house-q2.glb',
    'env/clouds-1':'assets/environment/clouds-1.glb',
    'env/clouds-2':'assets/environment/clouds-2.glb',
    'env/tuft':'assets/environment/tuft.glb',
    'env/grass-1':'assets/environment/grass-1.glb',
    'env/grass-2':'assets/environment/grass-2.glb',
    'env/flowers':'assets/environment/flowers.glb',
    'env/elevator':'assets/environment/elevator.glb',
    'weapons/assault-rifle-mdbcte6hh3':'assets/weapons/assault-rifle-mdbcte6hh3.glb', 'weapons/assault-rifle-xgebgfqxyg':'assets/weapons/assault-rifle-xgebgfqxyg.glb', 'weapons/pistol-l1u7kkjzy2':'assets/weapons/pistol-l1u7kkjzy2.glb', 'weapons/pistol-m6rrknpfim':'assets/weapons/pistol-m6rrknpfim.glb', 'weapons/revolver-e9wrywgp9d':'assets/weapons/revolver-e9wrywgp9d.glb', 'weapons/shotgun-f54zsbzz8k':'assets/weapons/shotgun-f54zsbzz8k.glb', 'weapons/sniper-rifle-zkwsiy3jov':'assets/weapons/sniper-rifle-zkwsiy3jov.glb', 'weapons/submachine-gun-e66lwulng4':'assets/weapons/submachine-gun-e66lwulng4.glb', 'weapons/submachine-gun-i9pqb6hwic':'assets/weapons/submachine-gun-i9pqb6hwic.glb', 'weapons/submachine-gun-thbpaytk5r':'assets/weapons/submachine-gun-thbpaytk5r.glb', 'weapons/submachine-gun-wnfec6z9ii':'assets/weapons/submachine-gun-wnfec6z9ii.glb',
    'street/bus':'assets/city1/bus.glb',
    'street/bicycle':'assets/city1/bicycle.glb',
    'street/hydrant':'assets/city1/fire-hydrant.glb',
    'street/mailbox':'assets/city1/mailbox.glb',
    'street/trash':'assets/city1/trash-can.glb',
    'street/planter':'assets/city1/flower-pot.glb',
    'street/bench':'assets/city1/bench.glb',
    'street/box':'assets/city1/box.glb',
    'int/houseplant':'assets/interior/houseplant.glb',
    'int/lamp':'assets/interior/lamp.glb',
    'int/couch':'assets/interior/couch-large.glb',
    'int/table':'assets/interior/table-round-large.glb',
    'int/shelf':'assets/interior/shelf-large.glb',
    'int/bed':'assets/interior/bed-king.glb',
    'int/fridge':'assets/interior/kitchen-fridge.glb',
    'veh/1994-nissan-180mx':'assets/city2/1994-nissan-180mx.glb',
    'veh/2015-dodge-challenger':'assets/city2/2015-dodge-challenger.glb',
    'veh/car':'assets/city1/car.glb',
    'veh/car-model':'assets/city2/car-model.glb',
    'veh/car-unqqkultru':'assets/city1/car-unqqkultru.glb',
    'veh/convertible':'assets/city2/convertible.glb',
    'veh/mitsubishi-l200':'assets/city2/mitsubishi-l200.glb',
    'veh/nissan-gtr':'assets/city2/nissan-gtr.glb',
    'veh/pickup-truck':'assets/city1/pickup-truck.glb',
    'veh/sports-car':'assets/city1/sports-car.glb',
    'veh/sports-car-gzj704dxdr':'assets/city1/sports-car-gzj704dxdr.glb',
    'veh/suv':'assets/city1/suv.glb',
    'veh/van':'assets/city1/van.glb'
  };
  window.GLBS = {};
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;background:#05080e;color:#fff;display:flex;align-items:center;justify-content:center;font:18px sans-serif;z-index:999';
  box.textContent = 'Загрузка моделей…';
  document.body.appendChild(box);
  var keys = Object.keys(FILES), done = 0;
  var loader = new THREE.GLTFLoader();
  var layoutP = fetch('js/city_layout.json').then(function(r){return r.json()}).then(function(j){window.CITY_LAYOUT=j}).catch(function(){window.CITY_LAYOUT=[]});
  Promise.all(keys.map(function (k) {
    return new Promise(function (res) {
      loader.load(FILES[k], function (g) { GLBS[k] = g.scene; (window.GLBANIM = window.GLBANIM || {})[k] = g.animations; res(); },
        undefined, function (e) { console.warn('Не загрузилась модель', k, e); res(); });
    }).then(function () {
      done++;
      box.textContent = 'Загрузка моделей… ' + Math.round(done / keys.length * 100) + '%';
    });
  })).then(function () { return layoutP; }).then(function () {
    var s = document.createElement('script');
    s.src = 'js/game.js';
    s.onload = function () { box.remove(); };
    s.onerror = function () { box.textContent = 'Не удалось загрузить игру'; };
    document.body.appendChild(s);
  });
})();
