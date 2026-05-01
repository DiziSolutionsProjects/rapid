//This is for hiding the Spline logo in the viewer. Since the Spline viewer is encapsulated in a shadow DOM, we need to inject CSS into the shadow root to hide the logo element. This code listens for the 'load' event of the Spline viewer, then creates and injects a style tag that targets the #logo element to hide it effectively.




document.addEventListener("DOMContentLoaded", () => {
  const splineViewer = document.querySelector('spline-viewer');
  const splineWrapper = document.querySelector('.spline-wrapper');

  if (!splineViewer) return;

  // 1. Force the fade-in immediately (Fallback if event fails)
  setTimeout(() => {
    if (splineWrapper) splineWrapper.classList.add('loaded');
  }, 500); // 500ms delay to allow initial render

  // 2. Aggressively hunt for the Shadow DOM to kill the watermark
  const removeWatermark = setInterval(() => {
    // Check if the shadow root has been created yet
    if (splineViewer.shadowRoot) {
      
      // Inject the CSS directly into the Shadow DOM
      const style = document.createElement('style');
      // Targeting both the #logo ID and any links to spline.design just in case they update their HTML
      style.textContent = `
        #logo, a[href*="spline.design"] { 
          display: none !important; 
          opacity: 0 !important; 
          pointer-events: none !important; 
          visibility: hidden !important;
          width: 0 !important;
          height: 0 !important;
        }
      `;
      
      splineViewer.shadowRoot.appendChild(style);
      
      // Stop checking once we've successfully injected the style
      clearInterval(removeWatermark);
    }
  }, 100); // Check every 100 milliseconds

  // Stop checking after 5 seconds so we don't cause performance issues if something breaks
  setTimeout(() => clearInterval(removeWatermark), 5000); 
});




// gsap scroll trigger for robot
document.addEventListener("DOMContentLoaded", () => {
  // 1. Register GSAP ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);

  const splineViewer = document.querySelector('.spline-robot');
  const splineWrapper = document.querySelector('.spline-wrapper');

  if (!splineViewer) return;

  // 2. Hide Watermark via Shadow DOM Injection
  const removeWatermark = setInterval(() => {
    if (splineViewer.shadowRoot) {
      const style = document.createElement('style');
      style.textContent = `
        #logo, a[href*="spline.design"] { 
          display: none !important; 
          opacity: 0 !important; 
          pointer-events: none !important; 
          visibility: hidden !important;
          width: 0 !important;
          height: 0 !important;
        }
      `;
      splineViewer.shadowRoot.appendChild(style);
      clearInterval(removeWatermark);
    }
  }, 100);

  setTimeout(() => clearInterval(removeWatermark), 5000);

  // 3. GSAP Animations (Triggered after the model loads)
  splineViewer.addEventListener('load', () => {
    
    // A. The Entrance Animation
    // Creates a "floating up out of the blur" effect
    gsap.fromTo(splineWrapper, 
      { 
        opacity: 0, 
        y: 80, // Start slightly lower
        scale: 0.9, 
        filter: "blur(15px)" 
      }, 
      { 
        opacity: 1, 
        y: 0, 
        scale: 1, 
        filter: "blur(0px)", 
        duration: 1.8, 
        ease: "power3.out" 
      }
    );

    // B. The Scroll Parallax Animation
    // Creates a sense of depth as the user scrolls past the hero section
    gsap.to(splineWrapper, {
      y: -120,          // Floats upward relative to the scroll
      rotationZ: 4,     // Adds a very slight, natural tilt
      scale: 0.95,      // Pushes it slightly into the background
      ease: "none",     // Linear movement linked to scroll
      scrollTrigger: {
        trigger: ".home_banner_03",
        start: "top top",         // Animation starts when hero is at top of screen
        end: "bottom top",        // Animation ends when hero leaves the screen
        scrub: 1.5,               // Smooth catching up effect (1.5 second delay)
      }
    });
  });

  // 4. Fallback in case the Spline 'load' event fires too quickly from browser cache
  setTimeout(() => {
    if (gsap.getProperty(splineWrapper, "opacity") === 0) {
      // Manually dispatch a load event if GSAP hasn't animated it after 1.5 seconds
      splineViewer.dispatchEvent(new Event('load'));
    }
  }, 1500);
});






// brands

$(document).ready(function() {
    gsap.registerPlugin(ScrollTrigger);

    // 1. Entry Animation
    gsap.from(".saas-glass-row", {
      scrollTrigger: {
        trigger: ".saas-trusted-section",
        start: "top 85%", 
        toggleActions: "play none none none"
      },
      y: 40,
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: "power3.out"
    });

    // 2. Marquee Infinite Loop Logic
    const marqueeLeft = gsap.to(".saas-marquee-left .saas-marquee-track", {
      xPercent: -50,
      repeat: -1,
      duration: 30, // Slightly slower for a more premium, relaxed feel
      ease: "none"
    });

    const marqueeRight = gsap.fromTo(".saas-marquee-right .saas-marquee-track", 
      { xPercent: -50 },
      { 
        xPercent: 0, 
        repeat: -1, 
        duration: 30, 
        ease: "none" 
      }
    );

    // 3. Performance Optimization
    ScrollTrigger.create({
      trigger: ".saas-trusted-section",
      start: "top bottom",
      end: "bottom top",
      onEnter: () => { marqueeLeft.play(); marqueeRight.play(); },
      onLeave: () => { marqueeLeft.pause(); marqueeRight.pause(); },
      onEnterBack: () => { marqueeLeft.play(); marqueeRight.play(); },
      onLeaveBack: () => { marqueeLeft.pause(); marqueeRight.pause(); }
    });
  });




  // draggging


  /**
 * Advanced Premium Interactions for .feature-block1-item
 * Includes: Magnetic hover, depth layering, parallax movement, and draggable elastic physics.
 */
function initPremiumFeatures() {
  const wrap = document.querySelector('.feature-block1-wrap');
  const items = gsap.utils.toArray('.feature-block1-item');

  if (!wrap || items.length === 0) return;

  // Depth Layering & Parallax Configuration
  const layers = [
    { scale: 1,    zIndex: 3, parallaxDepth: 0.05 },  // Front
    { scale: 0.95, zIndex: 2, parallaxDepth: 0.03 },  // Mid
    { scale: 0.9,  zIndex: 1, parallaxDepth: 0.015 }  // Back
  ];

  let mouseX = 0;
  let mouseY = 0;
  let isHoveringAnyItem = false;

  // 1. Initial State Setup & Scroll Entry
  items.forEach((item, index) => {
    const layer = layers[index] || layers[0]; // Fallback if more than 3 items exist

    // Cache base states for smooth restoration
    item.dataset.baseScale = layer.scale;
    item.dataset.baseZ = layer.zIndex;
    item.dataset.depth = layer.parallaxDepth;

    gsap.set(item, {
      scale: 0, // Starts at 0 for the scroll entrance bounce
      zIndex: layer.zIndex,
      transformOrigin: "center center"
    });

    // ScrollTrigger Bounce In
    gsap.to(item, {
      scrollTrigger: {
        trigger: wrap,
        start: "top 80%",
        toggleActions: "play none none none" // Only play once
      },
      scale: layer.scale,
      duration: 1.2,
      ease: "elastic.out(1, 0.5)",
      delay: index * 0.1 // Staggered entry
    });

    // Optimized interpolators for the magnetic effect (better than standard to() tweens)
    const xMagnet = gsap.quickTo(item, "x", { duration: 0.5, ease: "power3.out" });
    const yMagnet = gsap.quickTo(item, "y", { duration: 0.5, ease: "power3.out" });

    // --- ITEM LEVEL: Magnetic & Depth Logic ---
    item.addEventListener('mouseenter', () => {
      isHoveringAnyItem = true;
      const dragInstance = Draggable.get(item);
      if (dragInstance && dragInstance.isDragging) return;

      // Bring to front, scale up, subtle glow
      gsap.to(item, {
        scale: 1.08,
        zIndex: 10,
        filter: "brightness(1.05)", 
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto"
      });

      // Fade siblings to create depth focus
      items.forEach(sibling => {
        if (sibling !== item) {
          gsap.to(sibling, { opacity: 0.7, duration: 0.4, ease: "power2.out" });
        }
      });
    });

    item.addEventListener('mousemove', (e) => {
      const dragInstance = Draggable.get(item);
      if (dragInstance && dragInstance.isDragging) return;

      const rect = item.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Calculate raw pull distance
      let pullX = (e.clientX - centerX) * 0.25;
      let pullY = (e.clientY - centerY) * 0.25;

      // Constrain pull to a max of 25px
      pullX = Math.max(-25, Math.min(25, pullX));
      pullY = Math.max(-25, Math.min(25, pullY));

      xMagnet(pullX);
      yMagnet(pullY);
    });

    item.addEventListener('mouseleave', () => {
      isHoveringAnyItem = false;
      const dragInstance = Draggable.get(item);
      if (dragInstance && dragInstance.isDragging) return;

      // Restore baseline depth & styling
      gsap.to(item, {
        scale: parseFloat(item.dataset.baseScale),
        zIndex: parseInt(item.dataset.baseZ),
        filter: "brightness(1)",
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto"
      });

      // Restore sibling opacity
      items.forEach(sibling => {
        if (sibling !== item) {
          gsap.to(sibling, { opacity: 1, duration: 0.4, ease: "power2.out" });
        }
      });

      // Elastic snap back to the current parallax baseline
      const depth = parseFloat(item.dataset.depth);
      gsap.to(item, {
        x: mouseX * 100 * depth,
        y: mouseY * 100 * depth,
        duration: 1.5,
        ease: "elastic.out(1, 0.3)",
        overwrite: "auto"
      });
    });

    // --- DRAGGABLE: Tactile Physics ---
    Draggable.create(item, {
      type: "x,y",
      onPress: function () {
        // Slight squish on press for a tactile "Apple-like" feel
        gsap.to(this.target, { scale: 1.02, duration: 0.2, ease: "power2.out" });
      },
      onDragStart: function () {
        this.target.style.zIndex = 20; // Lock to top during drag
      },
      onRelease: function () {
        // Elastic snap back to absolute 0
        gsap.to(this.target, {
          x: 0,
          y: 0,
          scale: parseFloat(this.target.dataset.baseScale),
          zIndex: parseInt(this.target.dataset.baseZ),
          duration: 1.2,
          ease: "elastic.out(1, 0.3)",
          overwrite: "auto"
        });
      }
    });
  });

  // --- WRAPPER LEVEL: Parallax ---
  wrap.addEventListener('mousemove', (e) => {
    // Yield to the magnetic effect if the user is directly interacting with an item
    if (isHoveringAnyItem) return; 

    const rect = wrap.getBoundingClientRect();
    
    // Normalize coordinates (-1 to 1) for consistent offset scaling
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    items.forEach(item => {
      const dragInstance = Draggable.get(item);
      if (dragInstance && dragInstance.isDragging) return;

      const depth = parseFloat(item.dataset.depth);
      gsap.to(item, {
        x: mouseX * 100 * depth,
        y: mouseY * 100 * depth,
        duration: 1,
        ease: "power2.out",
        overwrite: "auto"
      });
    });
  });

  wrap.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
    
    // Reset all non-dragged items back to origin
    items.forEach(item => {
      const dragInstance = Draggable.get(item);
      if (dragInstance && dragInstance.isDragging) return;

      gsap.to(item, {
        x: 0,
        y: 0,
        duration: 1.5,
        ease: "elastic.out(1, 0.3)",
        overwrite: "auto"
      });
    });
  });
}

// Initialize on DOM load
window.addEventListener("DOMContentLoaded", () => {
  // Ensure plugins are registered
  gsap.registerPlugin(ScrollTrigger, Draggable);
  initPremiumFeatures();
});






// serices scroll trigger
