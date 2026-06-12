document.addEventListener('DOMContentLoaded', () => {
    const viewer = document.getElementById('viewer');
    const progressBar = document.querySelector('.custom-progress-bar');
    const updateBar = document.querySelector('.update-bar');
    const loadingLabel = document.querySelector('.loading-label');
    
    // Control elements
    const toggleAutoRotate = document.getElementById('toggle-auto-rotate');
    const sliderShadowIntensity = document.getElementById('shadow-intensity');
    const valueShadowIntensity = document.getElementById('shadow-intensity-val');
    const sliderShadowSoftness = document.getElementById('shadow-softness');
    const valueShadowSoftness = document.getElementById('shadow-softness-val');
    const sliderExposure = document.getElementById('exposure');
    const valueExposure = document.getElementById('exposure-val');
    
    // Info elements
    const infoFileName = document.getElementById('info-file-name');
    const infoFileSize = document.getElementById('info-file-size');
    const infoMaterials = document.getElementById('info-materials');
    const infoNodes = document.getElementById('info-nodes');
    
    // Actions
    const btnResetView = document.getElementById('btn-reset-view');
    const btnScreenshot = document.getElementById('btn-screenshot');
    const hudScreenshot = document.getElementById('hud-screenshot');
    const hudReset = document.getElementById('hud-reset');
    const hudToggleGrid = document.getElementById('hud-toggle-grid');
    
    // Dropzone & File Input
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('file-input');

    // Toast element
    const toastContainer = document.getElementById('toast-container');

    // Set initial file info for default model
    updateFileInfo('41.glb', 20320276); // ~19.38 MB

    // Show toast message
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type === 'error' ? 'error' : ''}`;
        toast.innerHTML = `
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                ${type === 'error' 
                    ? '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>' 
                    : '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'
                }
            </svg>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);
        
        // Trigger reflow for animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Remove toast after duration
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // Format file size
    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    // Update File Information UI
    function updateFileInfo(name, size) {
        infoFileName.textContent = name;
        infoFileSize.textContent = formatBytes(size);
    }

    // Loading indicator
    viewer.addEventListener('progress', (event) => {
        const progress = event.detail.totalProgress;
        updateBar.style.width = `${progress * 100}%`;
        
        if (progress === 1) {
            progressBar.classList.add('hide');
            loadingLabel.classList.add('hide');
        } else {
            progressBar.classList.remove('hide');
            loadingLabel.classList.remove('hide');
        }
    });

    // Model Loaded event
    viewer.addEventListener('load', () => {
        showToast('Model loaded successfully!');
        
        // Retrieve internal model info if available
        try {
            if (viewer.model) {
                const materialsCount = viewer.model.materials ? viewer.model.materials.length : 0;
                infoMaterials.textContent = materialsCount;
                
                // Get number of nodes or scenes if possible
                // (ModelViewer exposes scene graphs dynamically)
                let nodesCount = 'N/A';
                if (viewer.model.scenes && viewer.model.scenes.length > 0) {
                    nodesCount = viewer.model.scenes.length;
                }
                infoNodes.textContent = nodesCount;
            }
        } catch (e) {
            console.warn('Could not read advanced model data', e);
            infoMaterials.textContent = 'Detected';
            infoNodes.textContent = 'Detected';
        }
    });

    // 1. Auto Rotate Control
    toggleAutoRotate.addEventListener('change', (e) => {
        if (e.target.checked) {
            viewer.setAttribute('auto-rotate', '');
            showToast('Auto-rotation enabled');
        } else {
            viewer.removeAttribute('auto-rotate');
            showToast('Auto-rotation disabled');
        }
    });

    // 2. Shadow Intensity Control
    sliderShadowIntensity.addEventListener('input', (e) => {
        const val = e.target.value;
        valueShadowIntensity.textContent = val;
        viewer.setAttribute('shadow-intensity', val);
    });

    // 3. Shadow Softness Control
    sliderShadowSoftness.addEventListener('input', (e) => {
        const val = e.target.value;
        valueShadowSoftness.textContent = val;
        viewer.setAttribute('shadow-softness', val);
    });

    // 4. Exposure (Lighting) Control
    sliderExposure.addEventListener('input', (e) => {
        const val = e.target.value;
        valueExposure.textContent = val;
        viewer.setAttribute('exposure', val);
    });

    // 5. Reset Camera View
    function resetCamera() {
        // Reset orbit, target and field of view
        viewer.cameraOrbit = 'unset';
        viewer.cameraTarget = 'unset';
        viewer.fieldOfView = 'unset';
        showToast('Camera view reset');
    }
    btnResetView.addEventListener('click', resetCamera);
    hudReset.addEventListener('click', resetCamera);

    // 6. Screenshot Capture
    async function captureScreenshot() {
        try {
            const dataUrl = viewer.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `3d-viewer-screenshot-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
            showToast('Screenshot saved!');
        } catch (error) {
            console.error('Screenshot failed', error);
            showToast('Failed to take screenshot', 'error');
        }
    }
    btnScreenshot.addEventListener('click', captureScreenshot);
    hudScreenshot.addEventListener('click', captureScreenshot);

    // 7. Toggle Grid Background
    let gridActive = false;
    hudToggleGrid.addEventListener('click', () => {
        gridActive = !gridActive;
        const viewport = document.querySelector('.viewport-container');
        if (gridActive) {
            viewport.style.backgroundImage = 'radial-gradient(circle at 50% 50%, #1a2235 0%, #080b11 100%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)';
            viewport.style.backgroundSize = '100% 100%, 40px 40px, 40px 40px';
            viewport.style.backgroundPosition = 'center, center, center';
            hudToggleGrid.style.color = 'var(--accent-color)';
            hudToggleGrid.style.borderColor = 'var(--accent-color)';
            hudToggleGrid.style.boxShadow = 'var(--accent-glow)';
            showToast('Grid helper enabled');
        } else {
            viewport.style.backgroundImage = 'radial-gradient(circle at 50% 50%, #1a2235 0%, #080b11 100%)';
            viewport.style.backgroundSize = 'auto';
            hudToggleGrid.style.color = '';
            hudToggleGrid.style.borderColor = '';
            hudToggleGrid.style.boxShadow = '';
            showToast('Grid helper disabled');
        }
    });

    // 8. Drag and Drop File Loading
    function loadFile(file) {
        if (!file) return;
        
        const extension = file.name.split('.').pop().toLowerCase();
        if (extension === 'glb' || extension === 'gltf') {
            const fileUrl = URL.createObjectURL(file);
            viewer.src = fileUrl;
            updateFileInfo(file.name, file.size);
            showToast(`Loading local file: ${file.name}...`);
        } else {
            showToast('Unsupported format. Please upload a .glb or .gltf file.', 'error');
        }
    }

    // Setup drag & drop styles and events
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.remove('dragover');
        }, false);
    });

    dropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const file = dt.files[0];
        loadFile(file);
    });

    dropzone.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        loadFile(file);
    });
});
