
(function() {
  var ANIMATIONS = {
    'reveal-up':    'revealed-up',
    'reveal-left':  'revealed-left',
    'reveal-right': 'revealed-right',
    'reveal-scale': 'revealed-scale'
  };

  function initScrollReveal() {
    var elements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
    if (!elements.length) return;

    var rows = document.querySelectorAll('.row');
    rows.forEach(function(row) {
      var items = row.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
      items.forEach(function(item, index) {
        item.style.transitionDelay = (index * 0.15) + 's';
      });
    });

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          
          Object.keys(ANIMATIONS).forEach(function(cls) {
            if (el.classList.contains(cls)) {
              el.classList.add(ANIMATIONS[cls]);
            }
          });
          observer.unobserve(el);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(function(el) {
      observer.observe(el);
    });
  }

  document.addEventListener('DOMContentLoaded', initScrollReveal);
})();
