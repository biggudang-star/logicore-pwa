/**
 * ============================================================================
 * KONFIGURASI BACKEND GOOGLE APPS SCRIPT
 * ============================================================================
 */
const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwrmlxpp_YsgjjNWSz5CIqBKTJmecfsZRK8ng9hLVJ3hDVab1fxJNzqgbL77YkEsjcqDA/exec';
const DEFAULT_API_KEY = 'wms-tms-fms-rahasia-2026-x9k2p8';

// Registrasi Service Worker PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Registrasi SW gagal:', err);
    });
  });
}

function supplyChainApp() {
  return {
    // --- Konfigurasi & Sesi ---
    apiUrl: localStorage.getItem('sc_api_url') || DEFAULT_API_URL,
    apiKey: localStorage.getItem('sc_api_key') || DEFAULT_API_KEY,
    showConfigModal: false,
    session: null, // { user, role }
    loginForm: { username: '', password: '' },
    loginLoading: false,
    loginError: '',

    // --- Status Sistem & Jaringan ---
    isOnline: navigator.onLine,
    isLoading: false,
    isSyncingLegacy: false,
    lastSyncTime: localStorage.getItem('sc_last_sync') || 'Belum pernah',
    offlineQueue: JSON.parse(localStorage.getItem('sc_offline_queue') || '[]'),
    isFlushingQueue: false,
    toast: { show: false, type: 'success', message: '' },

    // --- Navigasi ---
    activeTab: 'dashboard',

    // --- Data Modul ---
    summary: {
      scope: '-',
      wms: { total_sku: 0, total_stock_qty: 0, pending_pick_lines: 0, completed_pick_lines: 0 },
      tms: { total_do: 0, ready_to_ship: 0, in_transit: 0, delivered: 0, failed_return: 0, otif_pct: 100, active_manifests: 0 },
      fms: { total_vehicles: 0, operational_vehicles: 0, in_maintenance: 0 }
    },
    pickList: [],
    pickSearch: '',
    pickStatusFilter: 'OPEN',
    pickQuantities: {},

    shipments: [],
    manifests: [],
    tmsSubTab: 'pod', // 'pod' | 'shipments'
    podForm: {
      shipment_id: '',
      manifest_id: '',
      driver_id: '',
      vehicle_id: '',
      receiver_name: '',
      receiver_role: 'Staff Gudang / Toko',
      pod_status: 'FULL_DELIVERED',
      reject_reason: '',
      photo_base64: '',
      actual_lat_long: ''
    },
    gettingGps: false,

    vehicles: [],
    fuelLogs: [],
    fuelForm: {
      vehicle_id: '',
      odometer_km: '',
      fuel_type: 'BIOSOLAR',
      liters: '',
      total_cost_idr: '',
      receipt_photo_base64: ''
    },

    // --- Barcode Scanner ---
    scannerOpen: false,
    html5QrInstance: null,
    lastScannedCode: '',

    // ========================================================================
    // LIFECYCLE & AUTH
    // ========================================================================
    init() {
      const savedSession = localStorage.getItem('sc_session');
      if (savedSession) {
        try {
          this.session = JSON.parse(savedSession);
          this.setDefaultTabByRole();
          this.refreshAllData();
        } catch (e) {
          localStorage.removeItem('sc_session');
        }
      }

      window.addEventListener('online', () => {
        this.isOnline = true;
        this.notify('Koneksi internet kembali online. Mengirim antrean data...', 'success');
        this.flushOfflineQueue();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notify('Mode Offline aktif. Transaksi akan disimpan di perangkat.', 'warning');
      });
    },

    saveApiConfig() {
      localStorage.setItem('sc_api_url', this.apiUrl.trim());
      localStorage.setItem('sc_api_key', this.apiKey.trim());
      this.showConfigModal = false;
      this.notify('Konfigurasi API berhasil disimpan.', 'success');
    },

    async sha256Hex(text) {
      const msgBuffer = new TextEncoder().encode(text);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    },

    async handleLogin() {
      if (!this.apiUrl || this.apiUrl.includes('MASUKKAN_URL')) {
        this.loginError = 'URL Web App Google Apps Script belum diatur. Klik ikon Pengaturan API di atas.';
        return;
      }
      this.loginLoading = true;
      this.loginError = '';

      try {
        const passwordHash = await this.sha256Hex(this.loginForm.password);
        const res = await this.callApi('loginUser', {
          data: {
            username: this.loginForm.username.trim(),
            password_hash: passwordHash
          }
        }, false);

        this.session = res.data;
        localStorage.setItem('sc_session', JSON.stringify(this.session));
        this.loginForm.password = '';
        this.setDefaultTabByRole();
        this.notify(`Selamat datang, ${this.session.user.full_name}`, 'success');
        await this.refreshAllData();
      } catch (err) {
        this.loginError = err.message;
      } finally {
        this.loginLoading = false;
      }
    },

    logout() {
      this.stopScanner();
      localStorage.removeItem('sc_session');
      this.session = null;
      this.activeTab = 'dashboard';
    },

    // ========================================================================
    // RBAC NAVIGATION MAPPING (6 ROLE BACKEND)
    // ========================================================================
    get roleId() {
      return this.session?.user?.role_id || '';
    },

    get isAdminOrManagement() {
      return ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN'].includes(this.roleId);
    },

    get canTriggerSync() {
      return ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-ADMIN'].includes(this.roleId);
    },

    get availableMenus() {
      const r = this.roleId;
      const menus = [
        { id: 'dashboard', label: 'Dashboard', icon: 'home', allow: true },
        { id: 'wms', label: 'WMS Picking', icon: 'box', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN', 'ROL-WAREHOUSE'].includes(r) },
        { id: 'tms', label: 'TMS & e-POD', icon: 'truck', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN', 'ROL-OPS-FIELD'].includes(r) },
        { id: 'fms', label: 'FMS Armada', icon: 'fuel', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN', 'ROL-OPS-FIELD'].includes(r) }
      ];
      return menus.filter((m) => m.allow);
    },

    setDefaultTabByRole() {
      const allowed = this.availableMenus.map((m) => m.id);
      if (!allowed.includes(this.activeTab)) {
        this.activeTab = allowed[0] || 'dashboard';
      }
    },

    // ========================================================================
    // API CLIENT & OFFLINE QUEUE ENGINE
    // ========================================================================
    async callApi(action, extraPayload = {}, requireAuth = true) {
      const payload = {
        api_key: this.apiKey,
        action: action,
        ...extraPayload
      };

      if (requireAuth && this.session?.user?.user_id) {
        payload.user_id = this.session.user.user_id;
      }

      // Gunakan text/plain agar terhindar dari CORS preflight OPTIONS pada GAS
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const json = await response.json();
      if (json.status !== 'success') {
        throw new Error(json.message || 'Terjadi kesalahan pada server API.');
      }
      return json;
    },

    enqueueOfflineTransaction(label, action, extraPayload) {
      const item = {
        queue_id: 'Q-' + Date.now(),
        label: label,
        action: action,
        payload: extraPayload,
        created_at: new Date().toLocaleString('id-ID')
      };
      this.offlineQueue.push(item);
      localStorage.setItem('sc_offline_queue', JSON.stringify(this.offlineQueue));
      this.notify(`Offline: "${label}" disimpan di antrean perangkat.`, 'warning');
    },

    async flushOfflineQueue() {
      if (this.isFlushingQueue || !this.isOnline || this.offlineQueue.length === 0) return;
      this.isFlushingQueue = true;

      const remaining = [];
      let sentCount = 0;

      for (const item of this.offlineQueue) {
        try {
          await this.callApi(item.action, item.payload, true);
          sentCount++;
        } catch (err) {
          // Jika masih gagal karena jaringan, pertahankan di antrean
          remaining.push(item);
        }
      }

      this.offlineQueue = remaining;
      localStorage.setItem('sc_offline_queue', JSON.stringify(this.offlineQueue));
      this.isFlushingQueue = false;

      if (sentCount > 0) {
        this.notify(`${sentCount} transaksi offline berhasil disinkronkan ke server!`, 'success');
        this.refreshAllData();
      }
    },

    // ========================================================================
    // LOAD & SYNC DATA
    // ========================================================================
    async refreshAllData() {
      if (!this.session || !this.isOnline) return;
      this.isLoading = true;
      try {
        const tasks = [
          this.loadDashboardSummary(),
          this.loadSyncStatus()
        ];

        if (this.availableMenus.some((m) => m.id === 'wms')) tasks.push(this.loadWmsPicking());
        if (this.availableMenus.some((m) => m.id === 'tms')) tasks.push(this.loadTmsData());
        if (this.availableMenus.some((m) => m.id === 'fms')) tasks.push(this.loadFmsData());

        await Promise.all(tasks);
      } catch (err) {
        console.warn('Sebagian data gagal dimuat:', err.message);
      } finally {
        this.isLoading = false;
      }
    },

    async loadDashboardSummary() {
      const res = await this.callApi('getDashboardSummary');
      if (res.data) this.summary = res.data;
    },

    async loadSyncStatus() {
      const res = await this.callApi('READ', { table: 'Sync_Logs' });
      if (Array.isArray(res.data) && res.data.length > 0) {
        const latest = res.data[res.data.length - 1];
        const formatted = this.formatDateTime(latest.sync_timestamp);
        this.lastSyncTime = formatted;
        localStorage.setItem('sc_last_sync', formatted);
      }
    },

    async triggerManualSync() {
      if (!this.isOnline) {
        this.notify('Tidak dapat melakukan sync saat offline.', 'error');
        return;
      }
      this.isSyncingLegacy = true;
      try {
        await this.callApi('syncLegacyData');
        const nowStr = this.formatDateTime(new Date().toISOString());
        this.lastSyncTime = nowStr;
        localStorage.setItem('sc_last_sync', nowStr);
        this.notify('Sinkronisasi data lama selesai!', 'success');
        await this.refreshAllData();
      } catch (err) {
        this.notify('Gagal Sync: ' + err.message, 'error');
      } finally {
        this.isSyncingLegacy = false;
      }
    },

    // ========================================================================
    // MODUL WMS: OUTBOUND PICKING & BARCODE SCANNER
    // ========================================================================
    async loadWmsPicking() {
      const res = await this.callApi('READ', { table: 'Outbound_Picking' });
      this.pickList = res.data || [];
      this.pickList.forEach((p) => {
        if (this.pickQuantities[p.pick_id] === undefined) {
          this.pickQuantities[p.pick_id] = p.qty_ordered;
        }
      });
    },

    get filteredPickList() {
      return this.pickList.filter((item) => {
        const matchStatus = this.pickStatusFilter === 'ALL' || item.pick_status === this.pickStatusFilter;
        const q = this.pickSearch.toLowerCase();
        const matchQuery =
          !q ||
          String(item.do_number).toLowerCase().includes(q) ||
          String(item.sku_id).toLowerCase().includes(q) ||
          String(item.source_bin_id).toLowerCase().includes(q);
        return matchStatus && matchQuery;
      });
    },

    async confirmPickItem(item) {
      const qtyPicked = Number(this.pickQuantities[item.pick_id] || item.qty_ordered);
      const reqPayload = {
        data: {
          pick_id: item.pick_id,
          qty_picked: qtyPicked
        }
      };

      // Optimistic UI update
      item.pick_status = 'STAGED';
      item.qty_picked = qtyPicked;

      if (!this.isOnline) {
        this.enqueueOfflineTransaction(`Pick SKU ${item.sku_id} (DO ${item.do_number})`, 'submitPickingWMS', reqPayload);
        return;
      }

      try {
        await this.callApi('submitPickingWMS', reqPayload);
        this.notify(`SKU ${item.sku_id} berhasil dikonfirmasi (${qtyPicked} unit).`, 'success');
        this.loadDashboardSummary();
      } catch (err) {
        if (!navigator.onLine) {
          this.enqueueOfflineTransaction(`Pick SKU ${item.sku_id} (DO ${item.do_number})`, 'submitPickingWMS', reqPayload);
        } else {
          this.notify('Gagal konfirmasi pick: ' + err.message, 'error');
          this.loadWmsPicking();
        }
      }
    },

    openScanner() {
      this.scannerOpen = true;
      this.lastScannedCode = '';
      this.$nextTick(() => {
        if (typeof Html5Qrcode === 'undefined') {
          this.notify('Library scanner belum termuat.', 'error');
          return;
        }
        this.html5QrInstance = new Html5Qrcode('qr-reader');
        this.html5QrInstance
          .start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 240, height: 160 } },
            (decodedText) => {
              this.handleBarcodeScanned(decodedText);
            },
            () => {}
          )
          .catch((err) => {
            this.notify('Kamera tidak dapat diakses: ' + err, 'error');
          });
      });
    },

    handleBarcodeScanned(code) {
      const cleanCode = String(code).trim();
      this.lastScannedCode = cleanCode;
      this.pickSearch = cleanCode;

      // Cari item OPEN yang cocok dengan barcode / SKU
      const matched = this.pickList.find(
        (p) => p.pick_status === 'OPEN' && String(p.sku_id).toLowerCase() === cleanCode.toLowerCase()
      );
      if (matched) {
        this.notify(`SKU Ditemukan: ${matched.sku_id} (DO ${matched.do_number})`, 'success');
        this.stopScanner();
      }
    },

    stopScanner() {
      if (this.html5QrInstance) {
        this.html5QrInstance.stop().then(() => {
          this.html5QrInstance.clear();
          this.html5QrInstance = null;
        }).catch(() => {});
      }
      this.scannerOpen = false;
    },

    // ========================================================================
    // MODUL TMS: MANIFESTS & SUBMIT e-POD (KOMPRESI FOTO CANVAS)
    // ========================================================================
    async loadTmsData() {
      const [shpRes, mnfRes] = await Promise.all([
        this.callApi('READ', { table: 'Shipments' }),
        this.callApi('READ', { table: 'Manifests' })
      ]);
      this.shipments = shpRes.data || [];
      this.manifests = mnfRes.data || [];
    },

    get activeShipmentsForPod() {
      return this.shipments.filter((s) => ['READY_TO_SHIP', 'ASSIGNED', 'IN_TRANSIT'].includes(s.shipment_status));
    },

    onSelectPodShipment() {
      const shp = this.shipments.find((s) => s.shipment_id === this.podForm.shipment_id);
      if (shp && shp.manifest_id) {
        this.podForm.manifest_id = shp.manifest_id;
        const mnf = this.manifests.find((m) => m.manifest_id === shp.manifest_id);
        if (mnf) {
          this.podForm.driver_id = mnf.driver_id || '';
          this.podForm.vehicle_id = mnf.vehicle_id || '';
        }
      }
    },

    captureGpsLocation() {
      if (!navigator.geolocation) {
        this.notify('Perangkat tidak mendukung GPS.', 'error');
        return;
      }
      this.gettingGps = true;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.podForm.actual_lat_long = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
          this.gettingGps = false;
          this.notify('Koordinat GPS berhasil dikunci.', 'success');
        },
        (err) => {
          this.gettingGps = false;
          this.notify('Gagal mengambil lokasi GPS: ' + err.message, 'error');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    },

    async handlePodPhotoUpload(event) {
      const file = event.target.files[0];
      if (!file) return;
      try {
        this.podForm.photo_base64 = await this.compressImageToBase64(file, 800, 0.65);
        this.notify('Foto POD berhasil dikompresi.', 'success');
      } catch (err) {
        this.notify('Gagal memproses foto: ' + err.message, 'error');
      }
    },

    /**
     * Kompresi gambar otomatis via HTML5 Canvas (mengubah foto kamera 5MB -> ~100KB)
     */
    compressImageToBase64(file, maxWidth = 800, quality = 0.65) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Watermark waktu kecil di pojok bawah foto bukti
            ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
            ctx.fillRect(0, height - 28, width, 28);
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px sans-serif';
            ctx.fillText(`LogiCore e-POD | ${new Date().toLocaleString('id-ID')}`, 10, height - 10);

            resolve(canvas.toDataURL('image/jpeg', quality));
          };
          img.onerror = reject;
          img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },

    async submitPodForm() {
      if (!this.podForm.shipment_id || !this.podForm.receiver_name) {
        this.notify('Pilih Nomor DO dan isi Nama Penerima terlebih dahulu.', 'error');
        return;
      }

      const reqPayload = {
        data: { ...this.podForm }
      };

      // Update status lokal langsung
      const targetShp = this.shipments.find((s) => s.shipment_id === this.podForm.shipment_id);
      if (targetShp) {
        targetShp.shipment_status = this.podForm.pod_status === 'FULL_REJECT' ? 'FAILED_RETURN' : 'DELIVERED';
      }

      const resetForm = () => {
        this.podForm.shipment_id = '';
        this.podForm.receiver_name = '';
        this.podForm.reject_reason = '';
        this.podForm.photo_base64 = '';
      };

      if (!this.isOnline) {
        this.enqueueOfflineTransaction(`e-POD Shipment ${reqPayload.data.shipment_id}`, 'submitDeliveryPOD', reqPayload);
        resetForm();
        return;
      }

      this.isLoading = true;
      try {
        await this.callApi('submitDeliveryPOD', reqPayload);
        this.notify('Bukti serah terima (e-POD) berhasil terkirim!', 'success');
        resetForm();
        await this.loadDashboardSummary();
      } catch (err) {
        if (!navigator.onLine) {
          this.enqueueOfflineTransaction(`e-POD Shipment ${reqPayload.data.shipment_id}`, 'submitDeliveryPOD', reqPayload);
          resetForm();
        } else {
          this.notify('Gagal kirim e-POD: ' + err.message, 'error');
        }
      } finally {
        this.isLoading = false;
      }
    },

    // ========================================================================
    // MODUL FMS: ARMADA & LOG BBM
    // ========================================================================
    async loadFmsData() {
      const [vhcRes, fuelRes] = await Promise.all([
        this.callApi('READ', { table: 'Vehicles' }),
        this.callApi('READ', { table: 'Fuel_Logs' })
      ]);
      this.vehicles = vhcRes.data || [];
      this.fuelLogs = (fuelRes.data || []).slice().reverse();
    },

    async handleFuelPhotoUpload(event) {
      const file = event.target.files[0];
      if (!file) return;
      this.fuelForm.receipt_photo_base64 = await this.compressImageToBase64(file, 700, 0.65);
    },

    async submitFuelLog() {
      if (!this.fuelForm.vehicle_id || !this.fuelForm.odometer_km || !this.fuelForm.liters) {
        this.notify('Lengkapi Armada, Odometer KM, dan Liter BBM.', 'error');
        return;
      }

      const reqPayload = {
        table: 'Fuel_Logs',
        data: {
          vehicle_id: this.fuelForm.vehicle_id,
          driver_id: this.session.user.user_id,
          manifest_id: '',
          fill_timestamp: new Date().toISOString(),
          odometer_km: Number(this.fuelForm.odometer_km),
          fuel_type: this.fuelForm.fuel_type,
          liters: Number(this.fuelForm.liters),
          total_cost_idr: Number(this.fuelForm.total_cost_idr) || 0,
          receipt_photo_url: this.fuelForm.receipt_photo_base64 ? '[BASE64_CAPTURED]' : '',
          km_per_liter_calc: 0
        }
      };

      const resetFuel = () => {
        this.fuelForm.odometer_km = '';
        this.fuelForm.liters = '';
        this.fuelForm.total_cost_idr = '';
        this.fuelForm.receipt_photo_base64 = '';
      };

      if (!this.isOnline) {
        this.enqueueOfflineTransaction(`Log BBM ${reqPayload.data.vehicle_id}`, 'CREATE', reqPayload);
        resetFuel();
        return;
      }

      this.isLoading = true;
      try {
        await this.callApi('CREATE', reqPayload);
        this.notify('Log pengisian BBM berhasil dicatat.', 'success');
        resetFuel();
        await this.loadFmsData();
      } catch (err) {
        if (!navigator.onLine) {
          this.enqueueOfflineTransaction(`Log BBM ${reqPayload.data.vehicle_id}`, 'CREATE', reqPayload);
          resetFuel();
        } else {
          this.notify('Gagal simpan Log BBM: ' + err.message, 'error');
        }
      } finally {
        this.isLoading = false;
      }
    },

    // ========================================================================
    // HELPERS
    // ========================================================================
    formatDateTime(isoStr) {
      if (!isoStr) return '-';
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return isoStr;
      return d.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    notify(message, type = 'success') {
      this.toast = { show: true, type, message };
      setTimeout(() => {
        this.toast.show = false;
      }, 4000);
    }
  };
}
