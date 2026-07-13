// Ad Media Carousel System
// Handles multi-media upload and rotation for ad blocks

(function() {
  const AdCarousel = (() => {
    const MAX_MEDIA_PER_BLOCK = 100;
    const ROTATION_INTERVAL = 5000; // 5 seconds
    const rotationTimers = {};

    // Storage key management
    const getMediaKey = (blockIndex) => `adMedia-block-${blockIndex}`;
    const getCurrentIndexKey = (blockIndex) => `adMediaIndex-block-${blockIndex}`;

    // Save media array to localStorage
    function saveMedia(blockIndex, mediaArray) {
      if (mediaArray.length > MAX_MEDIA_PER_BLOCK) {
        showAlert(document.querySelector('.alert-error'), `Maximum ${MAX_MEDIA_PER_BLOCK} media files allowed per block`);
        return false;
      }
      try {
        localStorage.setItem(getMediaKey(blockIndex), JSON.stringify(mediaArray));
        return true;
      } catch (e) {
        showAlert(document.querySelector('.alert-error'), 'Storage limit exceeded. Please reduce media files.');
        return false;
      }
    }

    // Retrieve media array from localStorage
    function getMedia(blockIndex) {
      try {
        const data = localStorage.getItem(getMediaKey(blockIndex));
        return data ? JSON.parse(data) : [];
      } catch (e) {
        return [];
      }
    }

    // Get current carousel index
    function getCurrentIndex(blockIndex) {
      return parseInt(localStorage.getItem(getCurrentIndexKey(blockIndex)) || '0', 10);
    }

    // Set current carousel index
    function setCurrentIndex(blockIndex, index) {
      localStorage.setItem(getCurrentIndexKey(blockIndex), index.toString());
    }

    // Display media in ad block
    function displayMedia(blockIndex) {
      const adBox = document.querySelector(`[data-ad-block="${blockIndex}"]`);
      if (!adBox) return;

      const adImage = adBox.querySelector('.ad-image');
      const media = getMedia(blockIndex);
      const countSpan = adBox.querySelector('.ad-media-count');

      if (countSpan) {
        countSpan.textContent = media.length;
      }

      if (media.length === 0) {
        adImage.classList.remove('has-media', 'icon-only');
        adImage.innerHTML = `<i class="fas fa-mobile-alt fa-3x"></i>`;
        return;
      }

      const currentIndex = getCurrentIndex(blockIndex);
      const currentMedia = media[currentIndex];

      adImage.innerHTML = '';
      adImage.classList.add('has-media');

      // Display image
      if (currentMedia.type.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = currentMedia.data;
        img.alt = `Ad ${currentIndex + 1}`;
        adImage.appendChild(img);
      }
      // Display video
      else if (currentMedia.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = currentMedia.data;
        video.controls = false;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        adImage.appendChild(video);
      }

      // Add media counter indicator
      if (media.length > 1) {
        const counter = document.createElement('div');
        counter.style.cssText = `
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(0,0,0,0.7);
          color: #74f7b4;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          z-index: 5;
        `;
        counter.textContent = `${currentIndex + 1}/${media.length}`;
        adImage.appendChild(counter);
      }
    }

    // Start auto-rotation for media
    function startRotation(blockIndex) {
      if (rotationTimers[blockIndex]) {
        clearInterval(rotationTimers[blockIndex]);
      }

      const media = getMedia(blockIndex);
      if (media.length <= 1) return;

      rotationTimers[blockIndex] = setInterval(() => {
        const currentIndex = getCurrentIndex(blockIndex);
        const nextIndex = (currentIndex + 1) % media.length;
        setCurrentIndex(blockIndex, nextIndex);
        displayMedia(blockIndex);
      }, ROTATION_INTERVAL);
    }

    // Handle file uploads
    function handleFileUpload(blockIndex, files) {
      const media = getMedia(blockIndex);
      let filesProcessed = 0;
      let filesLoaded = 0;

      Array.from(files).forEach((file) => {
        if (media.length >= MAX_MEDIA_PER_BLOCK) {
          showAlert(document.querySelector('.alert-error'), `Maximum ${MAX_MEDIA_PER_BLOCK} media files reached for this block`);
          return;
        }

        if (!file.type.match(/image\/*|video\/*/) && !file.name.match(/\.(mp4|webm|ogg)$/i)) {
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          media.push({
            type: file.type || 'image/jpeg',
            data: e.target.result,
            name: file.name
          });
          filesLoaded++;

          if (filesLoaded === filesProcessed) {
            if (saveMedia(blockIndex, media)) {
              setCurrentIndex(blockIndex, 0);
              displayMedia(blockIndex);
              startRotation(blockIndex);
              showAlert(document.querySelector('.alert-success'), `Added ${filesLoaded} media file(s) to ad block`);
            }
          }
        };
        reader.readAsDataURL(file);
        filesProcessed++;
      });
    }

    // Initialize a single ad block
    function initBlock(blockIndex) {
      const adBox = document.querySelector(`[data-ad-block="${blockIndex}"]`);
      if (!adBox) return;

      const fileInput = adBox.querySelector('.ad-file-input');
      const uploadBtn = adBox.querySelector('.ad-upload-btn');

      displayMedia(blockIndex);
      startRotation(blockIndex);

      if (uploadBtn) {
        uploadBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          fileInput?.click();
        });
      }

      if (fileInput) {
        fileInput.addEventListener('change', (e) => {
          if (e.target.files.length > 0) {
            handleFileUpload(blockIndex, e.target.files);
            e.target.value = '';
          }
        });
      }
    }

    // Public API
    return {
      init: () => {
        document.querySelectorAll('[data-ad-block]').forEach((adBox) => {
          const blockIndex = parseInt(adBox.getAttribute('data-ad-block'), 10);
          initBlock(blockIndex);
        });
      },
      getMedia: getMedia,
      setCurrentIndex: setCurrentIndex,
      displayMedia: displayMedia,
      startRotation: startRotation
    };
  })();

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      AdCarousel.init();
    });
  } else {
    AdCarousel.init();
  }

  // Expose globally if needed
  window.AdCarousel = AdCarousel;

  // Wait for ads to be loaded before initializing carousel
  function initializeCarousel() {
    AdCarousel.init();
  }

  if (document.getElementById('ads-placeholder')?.innerHTML.trim()) {
    // Ads already loaded
    initializeCarousel();
  } else {
    // Wait for ads to be loaded
    document.addEventListener('ads-loaded', initializeCarousel);
  }
})();
