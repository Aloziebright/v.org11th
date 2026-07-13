// Populate Ads with Sample Images
// Downloads images online and fills ad blocks

(function() {
  const PopulateAds = {
    // Sample product images from Unsplash (free, no auth needed)
    imageUrls: [
      {
        blockIndex: 0,
        title: 'Smartphone X1',
        urls: [
          'https://images.unsplash.com/photo-1511707267537-b85faf00021e?w=500&h=500&fit=crop',
          'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=500&h=500&fit=crop'
        ]
      },
      {
        blockIndex: 1,
        title: 'UltraBook Pro',
        urls: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop',
          'https://images.unsplash.com/photo-1588872657378-174f38689178?w=500&h=500&fit=crop'
        ]
      },
      {
        blockIndex: 2,
        title: 'AudioMax 500',
        urls: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
          'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=500&h=500&fit=crop'
        ]
      },
      {
        blockIndex: 3,
        title: 'Tablet Plus',
        urls: [
          'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=500&h=500&fit=crop',
          'https://images.unsplash.com/photo-1500694107954-a03f37f3f1e4?w=500&h=500&fit=crop'
        ]
      }
    ],

    // Convert image URL to base64
    async imageToBase64(url) {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        console.error(`Failed to fetch image from ${url}:`, error);
        return null;
      }
    },

    // Populate a single ad block
    async populateBlock(blockConfig) {
      try {
        const mediaArray = [];

        for (const url of blockConfig.urls) {
          const base64 = await this.imageToBase64(url);
          if (base64) {
            mediaArray.push({
              type: 'image/jpeg',
              data: base64,
              name: `${blockConfig.title}-${mediaArray.length + 1}.jpg`
            });
          }
        }

        if (mediaArray.length > 0) {
          const storageKey = `adMedia-block-${blockConfig.blockIndex}`;
          localStorage.setItem(storageKey, JSON.stringify(mediaArray));
          localStorage.setItem(`adMediaIndex-block-${blockConfig.blockIndex}`, '0');
          
          console.log(`✅ Populated block ${blockConfig.blockIndex} with ${mediaArray.length} images`);
          return true;
        }
        return false;
      } catch (error) {
        console.error(`Error populating block ${blockConfig.blockIndex}:`, error);
        return false;
      }
    },

    // Populate all blocks
    async populateAll() {
      console.log('🔄 Starting to populate ad blocks with sample images...');
      let successCount = 0;

      for (const blockConfig of this.imageUrls) {
        const success = await this.populateBlock(blockConfig);
        if (success) successCount++;
        // Add delay between requests to avoid rate limiting
        await new Promise(r => setTimeout(r, 500));
      }

      console.log(`✅ Population complete! ${successCount}/${this.imageUrls.length} blocks populated`);

      // Reload carousel to show new images
      if (window.AdCarousel && window.AdCarousel.init) {
        // Re-initialize carousel with new images
        setTimeout(() => {
          document.querySelectorAll('[data-ad-block]').forEach((box) => {
            const blockIndex = parseInt(box.getAttribute('data-ad-block'), 10);
            if (window.AdCarousel.displayMedia) {
              window.AdCarousel.displayMedia(blockIndex);
            }
            if (window.AdCarousel.startRotation) {
              window.AdCarousel.startRotation(blockIndex);
            }
          });
          alert(`✅ Successfully populated ${successCount} ad blocks with sample images!`);
        }, 100);
      }
    },

    // Quick check if blocks already have images
    checkExisting() {
      let populatedCount = 0;
      for (let i = 0; i < 4; i++) {
        const media = JSON.parse(localStorage.getItem(`adMedia-block-${i}`) || '[]');
        if (media.length > 0) populatedCount++;
      }
      return populatedCount;
    },

    // Initialize
    init() {
      const existing = this.checkExisting();
      if (existing === 0) {
        console.log('No ad images found. Ready to populate.');
      } else {
        console.log(`Found ${existing} blocks already populated`);
      }
    }
  };

  // Expose globally
  window.PopulateAds = PopulateAds;
  
  // Initialize on load
  PopulateAds.init();

  // Auto-populate on page load if blocks are empty
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (PopulateAds.checkExisting() === 0) {
        console.log('📸 Ad blocks empty. Auto-populating with sample images...');
        PopulateAds.populateAll();
      }
    });
  } else {
    // If DOMContentLoaded already fired
    if (PopulateAds.checkExisting() === 0) {
      console.log('📸 Ad blocks empty. Auto-populating with sample images...');
      PopulateAds.populateAll();
    }
  }
})();
