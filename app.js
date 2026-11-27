/**
 * ============================================================================
 * LOGI-CORE ENTERPRISE PWA v3.1 — FRONTEND APPLICATION ENGINE
 * ============================================================================
 */
const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwrmlxpp_YsgjjNWSz5CIqBKTJmecfsZRK8ng9hLVJ3hDVab1fxJNzqgbL77YkEsjcqDA/exec';
const DEFAULT_API_KEY = 'wms-tms-fms-rahasia-2026-x9k2p8';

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
    apiUrl: DEFAULT_API_URL,
    apiKey: DEFAULT_API_KEY,
    session: null,
    loginForm: { username: '', password: '' },
    loginLoading: false,
    loginError: '',

    // --- Status Jaringan & Sistem ---
    isOnline: navigator.onLine,
    isLoading: false,
    isSyncingLegacy: false,
    lastSyncTime: localStorage.getItem('sc_last_sync') || 'Belum pernah',
    offlineQueue: JSON.parse(localStorage.getItem('sc_offline_queue') || '[]'),
    isFlushingQueue: false,
    toast: { show: false, type: 'success', message: '' },

    // --- Navigasi & Dokumen Cetak ---
    activeTab: 'dashboard',
    printDoc: {
      type: '',
      docNumber: '',
      title: '',
      subtitle: '',
      meta: [],
      items: [],
      printedAt: '',
      printedBy: ''
    },

    // --- Data Ringkasan Dashboard ---
    summary: {
      scope: '-',
      wms: { total_sku: 0, total_stock_qty: 0, pending_pick_lines: 0, completed_pick_lines: 0 },
      tms: { total_do: 0, ready_to_ship: 0, in_transit: 0, delivered: 0, failed_return: 0, otif_pct: 100, active_manifests: 0 },
      fms: { total_vehicles: 0, operational_vehicles: 0, in_maintenance: 0 }
    },

    // --- Data Master Bersama ---
    skus: [],
    warehouses: [],
    bins: [],
    roles: [],
    users: [],

    // --- Modul WMS ---
    wmsSubTab: 'picking',
    pickList: [],
    pickSearch: '',
    pickStatusFilter: 'OPEN',
    pickQuantities: {},
    stocks: [],
    stockSearch: '',
    inboundForm: {
      po_do_ref: '',
      supplier_name: '',
      sku_id: '',
      batch_lot_no: 'BATCH-' + new Date().toISOString().slice(0, 10).replace(/-/g, ''),
      expiry_date: '',
      qty_received: '',
      target_bin_id: ''
    },
    editingStock: null,
    adjustStockQty: 0,

    // --- Modul TMS & e-POD ---
    tmsSubTab: 'manifest',
    shipments: [],
    shipmentSearch: '',
    shipmentStatusFilter: 'ALL',
    manifests: [],
    routes: [],
    selectedDoIds: [],
    manifestForm: {
      trip_date: new Date().toISOString().slice(0, 10),
      route_id: '',
      vehicle_id: '',
      driver_id: '',
      helper_user_id: ''
    },
    podForm: {
      shipment_id: '',
      manifest_id: '',
      driver_id: '',
      vehicle_id: '',
      receiver_name: '',
      receiver_role: 'Penerima Toko / Gudang',
      pod_status: 'FULL_DELIVERED',
      reject_reason: '',
      photo_base64: '',
      signature_base64: '',
      actual_lat_long: ''
    },
    gettingGps: false,
    sigDrawing: false,
    sigHasStroke: false,

    // --- Modul FMS ---
    fmsSubTab: 'fleet',
    vehicles: [],
    drivers: [],
    fuelLogs: [],
    maintLogs: [],
    showAddVehicleModal: false,
    vehicleForm: {
      plate_number: '',
      vehicle_type: 'PICKUP',
      brand_model: '',
      max_payload_kg: 1000,
      max_volume_cbm: 6,
      current_odometer_km: 0,
      stnk_expiry_date: '',
      kir_expiry_date: '',
      operational_status: 'AVAILABLE'
    },
    showAddDriverModal: false,
    driverForm: {
      user_id: '',
      license_type: 'SIM B1',
      license_number: '',
      license_expiry_date: '',
      assigned_vehicle_id: '',
      driver_status: 'ACTIVE'
    },
    fuelForm: {
      vehicle_id: '',
      odometer_km: '',
      fuel_type: 'BIOSOLAR',
      liters: '',
      total_cost_idr: '',
      receipt_photo_base64: ''
    },
    maintForm: {
      vehicle_id: '',
      maint_type: 'PREVENTIVE',
      description: '',
      trigger_odometer_km: '',
      scheduled_date: new Date().toISOString().slice(0, 10),
      vendor_workshop: '',
      cost_idr: 0,
      status: 'SCHEDULED'
    },

    // --- Modul Admin & Master ---
    masterSubTab: 'users',
    userForm: {
      username: '',
      full_name: '',
      email: '',
      password: '',
      role_id: 'ROL-WAREHOUSE',
      assigned_warehouse_id: 'WH-CBT-01',
      phone_wa: ''
    },
    binForm: {
      bin_id: '',
      warehouse_id: 'WH-CBT-01',
      zone_type: 'AMBIENT',
      rack_code: '',
      max_capacity_cbm: 10,
      status: 'ACTIVE'
    },
    routeForm: {
      route_id: '',
      route_name: '',
      warehouse_id: 'WH-CBT-01',
      estimated_distance_km: 25,
      estimated_duration_min: 60,
      toll_allowance_idr: 0
    },
    warehouseForm: {
      warehouse_id: '',
      warehouse_name: '',
      city: '',
      address: '',
      lat_long: '',
      geofence_radius_m: 150,
      status: 'ACTIVE'
    },

    // --- Barcode Scanner ---
    scannerOpen: false,
    html5QrInstance: null,

    // ========================================================================
    // LIFECYCLE & AUTH
    // ========================================================================
    init() {
      localStorage.removeItem('sc_api_url');
      localStorage.removeItem('sc_api_key');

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
        this.notify('Koneksi online kembali. Mengirim antrean offline...', 'success');
        this.flushOfflineQueue();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notify('Mode Offline aktif. Transaksi disimpan di perangkat.', 'warning');
      });
    },

    async sha256Hex(text) {
      const msgBuffer = new TextEncoder().encode(text);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    },

    async handleLogin() {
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
    // RBAC NAVIGATION MAPPING
    // ========================================================================
    get roleId() {
      return this.session?.user?.role_id || '';
    },

    get canTriggerSync() {
      return ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-ADMIN'].includes(this.roleId);
    },

    get availableMenus() {
      const r = this.roleId;
      const menus = [
        { id: 'dashboard', label: 'Dashboard', allow: true },
        { id: 'wms', label: 'WMS Gudang', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN', 'ROL-WAREHOUSE'].includes(r) },
        { id: 'tms', label: 'TMS & e-POD', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN', 'ROL-OPS-FIELD'].includes(r) },
        { id: 'fms', label: 'FMS Armada', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN', 'ROL-OPS-FIELD'].includes(r) },
        { id: 'master', label: 'User & Master', allow: ['ROL-SUPERADMIN', 'ROL-MANAGER', 'ROL-SUPERVISOR', 'ROL-ADMIN'].includes(r) }
      ];
      return menus.filter((m) => m.allow);
    },

    setDefaultTabByRole() {
      const allowed = this.availableMenus.map((m) => m.id);
      if (!allowed.includes(this.activeTab)) {
        this.activeTab = allowed[0] || 'dashboard';
      }
      if (this.roleId === 'ROL-OPS-FIELD') {
        this.tmsSubTab = 'pod';
        this.fmsSubTab = 'fuel';
      }
    },

    switchTab(tabId) {
      this.activeTab = tabId;
      if (tabId === 'tms' && this.tmsSubTab === 'pod') {
        this.$nextTick(() => this.initSignaturePad());
      }
    },

    // ========================================================================
    // API CLIENT & OFFLINE QUEUE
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

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const rawText = await response.text();
      let json;
      try {
        json = JSON.parse(rawText);
      } catch (e) {
        throw new Error('Server Apps Script mengembalikan halaman non-JSON. Pastikan deployment disetel ke "Anyone" dan "New version".');
      }

      if (json.status !== 'success') {
        throw new Error(json.message || 'Terjadi kesalahan pada server API.');
      }
      return json;
    },

    enqueueOfflineTransaction(label, action, extraPayload) {
      this.offlineQueue.push({
        queue_id: 'Q-' + Date.now(),
        label,
        action,
        payload: extraPayload,
        created_at: new Date().toLocaleString('id-ID')
      });
      localStorage.setItem('sc_offline_queue', JSON.stringify(this.offlineQueue));
      this.notify(`Offline: "${label}" disimpan ke antrean.`, 'warning');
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
          remaining.push(item);
        }
      }

      this.offlineQueue = remaining;
      localStorage.setItem('sc_offline_queue', JSON.stringify(this.offlineQueue));
      this.isFlushingQueue = false;

      if (sentCount > 0) {
        this.notify(`${sentCount} transaksi offline berhasil terkirim!`, 'success');
        this.refreshAllData();
      }
    },

    // ========================================================================
    // LOAD DATA TERPADU
    // ========================================================================
    async refreshAllData() {
      if (!this.session || !this.isOnline) return;
      this.isLoading = true;
      try {
        const tasks = [
          this.loadDashboardSummary(),
          this.loadSyncStatus(),
          this.loadMasterBase()
        ];

        if (this.availableMenus.some((m) => m.id === 'wms')) tasks.push(this.loadWmsData());
        if (this.availableMenus.some((m) => m.id === 'tms')) tasks.push(this.loadTmsData());
        if (this.availableMenus.some((m) => m.id === 'fms')) tasks.push(this.loadFmsData());
        if (this.availableMenus.some((m) => m.id === 'master')) tasks.push(this.loadUsersData());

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

    async loadMasterBase() {
      const [skuRes, whRes, binRes, roleRes] = await Promise.all([
        this.callApi('READ', { table: 'Items_SKU' }),
        this.callApi('READ', { table: 'Warehouses' }),
        this.callApi('READ', { table: 'Bin_Locations' }),
        this.callApi('READ', { table: 'Roles_RBAC' })
      ]);
      this.skus = skuRes.data || [];
      this.warehouses = whRes.data || [];
      this.bins = binRes.data || [];
      this.roles = roleRes.data || [];
    },

    async triggerManualSync() {
      if (!this.isOnline) {
        this.notify('Tidak bisa sync saat mode offline.', 'error');
        return;
      }
      this.isSyncingLegacy = true;
      try {
        await this.callApi('syncLegacyData');
        const nowStr = this.formatDateTime(new Date().toISOString());
        this.lastSyncTime = nowStr;
        localStorage.setItem('sc_last_sync', nowStr);
        this.notify('Sinkronisasi data legacy selesai!', 'success');
        await this.refreshAllData();
      } catch (err) {
        this.notify('Gagal Sync: ' + err.message, 'error');
      } finally {
        this.isSyncingLegacy = false;
      }
    },

    // ========================================================================
    // MODUL 2: WMS
    // ========================================================================
    async loadWmsData() {
      const [pckRes, stkRes] = await Promise.all([
        this.callApi('READ', { table: 'Outbound_Picking' }),
        this.callApi('READ', { table: 'Inventory_Stock' })
      ]);
      this.pickList = pckRes.data || [];
      this.stocks = stkRes.data || [];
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

    get filteredStocks() {
      const q = this.stockSearch.toLowerCase();
      return this.stocks.filter((s) =>
        !q ||
        String(s.sku_id).toLowerCase().includes(q) ||
        String(s.bin_id).toLowerCase().includes(q) ||
        String(s.batch_lot_no).toLowerCase().includes(q)
      );
    },

    getSkuName(skuId) {
      const found = this.skus.find((s) => String(s.sku_id) === String(skuId));
      return found ? found.sku_name : '';
    },

    printPickingList() {
      const rows = this.filteredPickList;
      if (rows.length === 0) {
        this.notify('Tidak ada daftar picking untuk dicetak.', 'warning');
        return;
      }
      this.printDoc = {
        type: 'picking',
        docNumber: 'PCK-' + new Date().toISOString().slice(0, 10).replace(/-/g, ''),
        title: 'WAREHOUSE PICKING LIST (DAFTAR PENGAMBILAN BARANG)',
        subtitle: 'Dokumen Kerja Tim Gudang — Metode FEFO / FIFO',
        meta: [
          { label: 'Cabang / Hub', value: this.summary.scope },
          { label: 'Filter Status', value: this.pickStatusFilter },
          { label: 'Total Baris Item', value: rows.length + ' Baris SKU' },
          { label: 'Tanggal Cetak', value: new Date().toLocaleString('id-ID') }
        ],
        items: rows.map((r, idx) => ({
          no: idx + 1,
          col1: r.do_number,
          col2: r.sku_id + (this.getSkuName(r.sku_id) ? ' — ' + this.getSkuName(r.sku_id) : ''),
          col3: r.source_bin_id || 'DEFAULT',
          col4: r.batch_lot_no || '-',
          col5: r.qty_ordered + ' Unit'
        })),
        printedAt: new Date().toLocaleString('id-ID'),
        printedBy: this.session?.user?.full_name || 'Admin'
      };
      this.$nextTick(() => window.print());
    },

    async confirmPickItem(item) {
      const qtyPicked = Number(this.pickQuantities[item.pick_id] || item.qty_ordered);
      const reqPayload = {
        data: { pick_id: item.pick_id, qty_picked: qtyPicked }
      };

      item.pick_status = 'STAGED';
      item.qty_picked = qtyPicked;

      if (!this.isOnline) {
        this.enqueueOfflineTransaction(`Pick SKU ${item.sku_id} (DO ${item.do_number})`, 'submitPickingWMS', reqPayload);
        return;
      }

      try {
        await this.callApi('submitPickingWMS', reqPayload);
        this.notify(`SKU ${item.sku_id} dikonfirmasi (${qtyPicked} unit).`, 'success');
        this.loadDashboardSummary();
      } catch (err) {
        if (!navigator.onLine) {
          this.enqueueOfflineTransaction(`Pick SKU ${item.sku_id} (DO ${item.do_number})`, 'submitPickingWMS', reqPayload);
        } else {
          this.notify('Gagal konfirmasi pick: ' + err.message, 'error');
          this.loadWmsData();
        }
      }
    },

    async submitInboundReceiving() {
      const f = this.inboundForm;
      const qty = Number(f.qty_received);
      if (!f.po_do_ref || !f.sku_id || !qty || qty <= 0) {
        this.notify('Lengkapi No. PO/SJ, Pilih SKU, dan Jumlah Diterima.', 'error');
        return;
      }

      const whId = this.session.user.assigned_warehouse_id === 'ALL' ? 'WH-CBT-01' : this.session.user.assigned_warehouse_id;
      const binId = f.target_bin_id || 'BIN-DEFAULT';
      const nowIso = new Date().toISOString();

      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Inbound_Receiving',
          data: {
            po_do_ref: f.po_do_ref.trim(),
            warehouse_id: whId,
            supplier_name: f.supplier_name.trim() || 'Supplier Umum',
            sku_id: f.sku_id,
            batch_lot_no: f.batch_lot_no.trim() || 'GENERAL',
            expiry_date: f.expiry_date || '',
            qty_expected: qty,
            qty_received: qty,
            target_bin_id: binId,
            qc_status: 'PASSED',
            received_by: this.session.user.user_id,
            received_at: nowIso
          }
        });

        const existing = this.stocks.find(
          (s) => s.warehouse_id === whId && s.bin_id === binId && s.sku_id === f.sku_id && s.batch_lot_no === (f.batch_lot_no.trim() || 'GENERAL')
        );

        if (existing) {
          await this.callApi('UPDATE', {
            table: 'Inventory_Stock',
            id: existing.stock_id,
            data: {
              qty_on_hand: Number(existing.qty_on_hand || 0) + qty,
              last_updated: nowIso
            }
          });
        } else {
          await this.callApi('CREATE', {
            table: 'Inventory_Stock',
            data: {
              warehouse_id: whId,
              bin_id: binId,
              sku_id: f.sku_id,
              batch_lot_no: f.batch_lot_no.trim() || 'GENERAL',
              expiry_date: f.expiry_date || '',
              qty_on_hand: qty,
              qty_allocated: 0,
              last_updated: nowIso
            }
          });
        }

        this.notify(`Inbound ${qty} unit SKU ${f.sku_id} berhasil masuk stok!`, 'success');
        this.inboundForm.po_do_ref = '';
        this.inboundForm.qty_received = '';
        await Promise.all([this.loadWmsData(), this.loadDashboardSummary()]);
      } catch (err) {
        this.notify('Gagal proses inbound: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    openAdjustStock(stk) {
      this.editingStock = stk;
      this.adjustStockQty = Number(stk.qty_on_hand || 0);
    },

    async saveStockAdjustment() {
      if (!this.editingStock) return;
      this.isLoading = true;
      try {
        await this.callApi('UPDATE', {
          table: 'Inventory_Stock',
          id: this.editingStock.stock_id,
          data: {
            qty_on_hand: Number(this.adjustStockQty),
            last_updated: new Date().toISOString()
          }
        });
        this.notify(`Stok ${this.editingStock.sku_id} berhasil disesuaikan.`, 'success');
        this.editingStock = null;
        await Promise.all([this.loadWmsData(), this.loadDashboardSummary()]);
      } catch (err) {
        this.notify('Gagal update stok: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    openScanner() {
      this.scannerOpen = true;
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
              const cleanCode = String(decodedText).trim();
              this.pickSearch = cleanCode;
              const matched = this.pickList.find(
                (p) => p.pick_status === 'OPEN' && String(p.sku_id).toLowerCase() === cleanCode.toLowerCase()
              );
              if (matched) {
                this.notify(`SKU Ditemukan: ${matched.sku_id} (DO ${matched.do_number})`, 'success');
                this.stopScanner();
              }
            },
            () => {}
          )
          .catch((err) => this.notify('Kamera tidak tersedia: ' + err, 'error'));
      });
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
    // MODUL 3: TMS
    // ========================================================================
    async loadTmsData() {
      const [shpRes, mnfRes, rteRes] = await Promise.all([
        this.callApi('READ', { table: 'Shipments' }),
        this.callApi('READ', { table: 'Manifests' }),
        this.callApi('READ', { table: 'Delivery_Routes' })
      ]);
      this.shipments = shpRes.data || [];
      this.manifests = (mnfRes.data || []).slice().reverse();
      this.routes = rteRes.data || [];
    },

    get readyToShipList() {
      return this.shipments.filter((s) => s.shipment_status === 'READY_TO_SHIP');
    },

    get activeShipmentsForPod() {
      return this.shipments.filter((s) => ['READY_TO_SHIP', 'ASSIGNED', 'IN_TRANSIT'].includes(s.shipment_status));
    },

    get filteredShipments() {
      return this.shipments.filter((s) => {
        const matchStatus = this.shipmentStatusFilter === 'ALL' || s.shipment_status === this.shipmentStatusFilter;
        const q = this.shipmentSearch.toLowerCase();
        const matchQ = !q ||
          String(s.do_number).toLowerCase().includes(q) ||
          String(s.customer_name).toLowerCase().includes(q) ||
          String(s.manifest_id || '').toLowerCase().includes(q);
        return matchStatus && matchQ;
      });
    },

    toggleSelectDo(shipmentId) {
      const idx = this.selectedDoIds.indexOf(shipmentId);
      if (idx >= 0) {
        this.selectedDoIds.splice(idx, 1);
      } else {
        this.selectedDoIds.push(shipmentId);
      }
    },

    selectAllReadyDo() {
      if (this.selectedDoIds.length === this.readyToShipList.length) {
        this.selectedDoIds = [];
      } else {
        this.selectedDoIds = this.readyToShipList.map((s) => s.shipment_id);
      }
    },

    async createDeliveryManifest() {
      if (this.selectedDoIds.length === 0) {
        this.notify('Centang minimal 1 DO siap kirim terlebih dahulu.', 'error');
        return;
      }
      if (!this.manifestForm.vehicle_id || !this.manifestForm.driver_id) {
        this.notify('Pilih Armada dan Driver yang bertugas.', 'error');
        return;
      }

      const whId = this.session.user.assigned_warehouse_id === 'ALL' ? 'WH-CBT-01' : this.session.user.assigned_warehouse_id;
      const manifestId = 'MNF-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900);

      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Manifests',
          data: {
            manifest_id: manifestId,
            trip_date: this.manifestForm.trip_date,
            warehouse_id: whId,
            route_id: this.manifestForm.route_id || 'DIRECT-DROP',
            vehicle_id: this.manifestForm.vehicle_id,
            driver_id: this.manifestForm.driver_id,
            helper_user_id: this.manifestForm.helper_user_id || '',
            total_do_count: this.selectedDoIds.length,
            load_utilization_pct: 85,
            departed_at: new Date().toISOString(),
            completed_at: '',
            manifest_status: 'IN_TRANSIT'
          }
        });

        for (let i = 0; i < this.selectedDoIds.length; i++) {
          await this.callApi('UPDATE', {
            table: 'Shipments',
            id: this.selectedDoIds[i],
            data: {
              manifest_id: manifestId,
              drop_sequence: i + 1,
              shipment_status: 'ASSIGNED'
            }
          });
        }

        await this.callApi('UPDATE', {
          table: 'Vehicles',
          id: this.manifestForm.vehicle_id,
          data: { operational_status: 'ON_TRIP' }
        });

        this.notify(`Manifest ${manifestId} (${this.selectedDoIds.length} DO) berhasil diterbitkan!`, 'success');
        this.selectedDoIds = [];
        await Promise.all([this.loadTmsData(), this.loadFmsData(), this.loadDashboardSummary()]);
      } catch (err) {
        this.notify('Gagal membuat manifest: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async completeDeliveryManifest(manifest) {
      this.isLoading = true;
      try {
        await this.callApi('UPDATE', {
          table: 'Manifests',
          id: manifest.manifest_id,
          data: {
            manifest_status: 'COMPLETED',
            completed_at: new Date().toISOString()
          }
        });

        if (manifest.vehicle_id) {
          await this.callApi('UPDATE', {
            table: 'Vehicles',
            id: manifest.vehicle_id,
            data: { operational_status: 'AVAILABLE' }
          });
        }

        manifest.manifest_status = 'COMPLETED';
        this.notify(`Trip ${manifest.manifest_id} selesai! Armada kembali AVAILABLE.`, 'success');
        await Promise.all([this.loadFmsData(), this.loadDashboardSummary()]);
      } catch (err) {
        this.notify('Gagal menutup manifest: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    printManifest(manifest) {
      const assignedDos = this.shipments
        .filter((s) => s.manifest_id === manifest.manifest_id)
        .sort((a, b) => (Number(a.drop_sequence) || 0) - (Number(b.drop_sequence) || 0));

      const drvObj = this.drivers.find((d) => d.driver_id === manifest.driver_id);
      const drvLabel = drvObj ? this.getDriverName(drvObj) : manifest.driver_id;

      this.printDoc = {
        type: 'manifest',
        docNumber: manifest.manifest_id,
        title: 'SURAT JALAN PENGIRIMAN (DELIVERY MANIFEST)',
        subtitle: 'Dokumen Resmi Serah Terima Muatan & Distribusi',
        meta: [
          { label: 'No. Manifest', value: manifest.manifest_id },
          { label: 'Tanggal Trip', value: manifest.trip_date },
          { label: 'Armada / No. Pol', value: this.getPlateNumber(manifest.vehicle_id) },
          { label: 'Driver Bertugas', value: drvLabel },
          { label: 'Rute / Gudang Asal', value: (manifest.route_id || '-') + ' (' + manifest.warehouse_id + ')' },
          { label: 'Status Trip', value: manifest.manifest_status }
        ],
        items: assignedDos.map((s, idx) => ({
          no: s.drop_sequence || idx + 1,
          col1: s.do_number,
          col2: s.customer_name,
          col3: s.delivery_address || '-',
          col4: (s.total_koli || '-') + ' Koli',
          col5: s.shipment_status
        })),
        printedAt: new Date().toLocaleString('id-ID'),
        printedBy: this.session?.user?.full_name || 'Dispatcher'
      };
      this.$nextTick(() => window.print());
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
        this.notify('Browser tidak mendukung GPS.', 'error');
        return;
      }
      this.gettingGps = true;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.podForm.actual_lat_long = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
          this.gettingGps = false;
          this.notify('Titik koordinat GPS terkunci.', 'success');
        },
        (err) => {
          this.gettingGps = false;
          this.notify('Gagal ambil GPS: ' + err.message, 'error');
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

    initSignaturePad() {
      const canvas = document.getElementById('pod-signature-canvas');
      if (!canvas) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width || 320;
      canvas.height = 150;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      this.sigHasStroke = false;
    },

    _getCanvasCoords(e, canvas) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    },

    startSignature(e) {
      const canvas = document.getElementById('pod-signature-canvas');
      if (!canvas) return;
      this.sigDrawing = true;
      this.sigHasStroke = true;
      const ctx = canvas.getContext('2d');
      const pos = this._getCanvasCoords(e, canvas);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    },

    drawSignature(e) {
      if (!this.sigDrawing) return;
      const canvas = document.getElementById('pod-signature-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const pos = this._getCanvasCoords(e, canvas);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    },

    endSignature() {
      if (!this.sigDrawing) return;
      this.sigDrawing = false;
      const canvas = document.getElementById('pod-signature-canvas');
      if (canvas && this.sigHasStroke) {
        this.podForm.signature_base64 = canvas.toDataURL('image/png');
      }
    },

    clearSignature() {
      this.podForm.signature_base64 = '';
      this.initSignaturePad();
    },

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

            ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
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
        this.notify('Pilih Nomor DO dan isi Nama Penerima.', 'error');
        return;
      }

      const reqPayload = { data: { ...this.podForm } };
      const targetShp = this.shipments.find((s) => s.shipment_id === this.podForm.shipment_id);
      if (targetShp) {
        targetShp.shipment_status = this.podForm.pod_status === 'FULL_REJECT' ? 'FAILED_RETURN' : 'DELIVERED';
      }

      const resetForm = () => {
        this.podForm.shipment_id = '';
        this.podForm.receiver_name = '';
        this.podForm.reject_reason = '';
        this.podForm.photo_base64 = '';
        this.clearSignature();
      };

      if (!this.isOnline) {
        this.enqueueOfflineTransaction(`e-POD ${reqPayload.data.shipment_id}`, 'submitDeliveryPOD', reqPayload);
        resetForm();
        return;
      }

      this.isLoading = true;
      try {
        await this.callApi('submitDeliveryPOD', reqPayload);
        this.notify('Bukti serah terima (e-POD) berhasil disimpan!', 'success');
        resetForm();
        await this.loadDashboardSummary();
      } catch (err) {
        if (!navigator.onLine) {
          this.enqueueOfflineTransaction(`e-POD ${reqPayload.data.shipment_id}`, 'submitDeliveryPOD', reqPayload);
          resetForm();
        } else {
          this.notify('Gagal kirim e-POD: ' + err.message, 'error');
        }
      } finally {
        this.isLoading = false;
      }
    },

    // ========================================================================
    // MODUL 4: FMS
    // ========================================================================
    async loadFmsData() {
      const [vhcRes, drvRes, fuelRes, mntRes] = await Promise.all([
        this.callApi('READ', { table: 'Vehicles' }),
        this.callApi('READ', { table: 'Drivers' }),
        this.callApi('READ', { table: 'Fuel_Logs' }),
        this.callApi('READ', { table: 'Maintenance_Schedules' })
      ]);
      this.vehicles = vhcRes.data || [];
      this.drivers = drvRes.data || [];
      this.fuelLogs = (fuelRes.data || []).slice().reverse();
      this.maintLogs = (mntRes.data || []).slice().reverse();
    },

    getDriverName(driver) {
      const u = this.users.find((x) => x.user_id === driver.user_id);
      return u ? `${u.full_name} (${driver.driver_id})` : `${driver.driver_id} (${driver.user_id})`;
    },

    getExpiryStatus(dateStr) {
      if (!dateStr) return { label: '-', urgent: false };
      const target = new Date(dateStr);
      if (isNaN(target.getTime())) return { label: dateStr, urgent: false };
      const diffDays = Math.ceil((target - new Date()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) return { label: `${dateStr} (EXPIRED)`, urgent: true };
      if (diffDays <= 30) return { label: `${dateStr} (${diffDays} hari lagi)`, urgent: true };
      return { label: dateStr, urgent: false };
    },

    async submitNewVehicle() {
      if (!this.vehicleForm.plate_number) {
        this.notify('Nomor Polisi wajib diisi.', 'error');
        return;
      }
      const whId = this.session.user.assigned_warehouse_id === 'ALL' ? 'WH-CBT-01' : this.session.user.assigned_warehouse_id;
      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Vehicles',
          data: {
            plate_number: this.vehicleForm.plate_number.toUpperCase().trim(),
            vehicle_type: this.vehicleForm.vehicle_type,
            brand_model: this.vehicleForm.brand_model.trim() || '-',
            home_warehouse_id: whId,
            max_payload_kg: Number(this.vehicleForm.max_payload_kg) || 1000,
            max_volume_cbm: Number(this.vehicleForm.max_volume_cbm) || 6,
            current_odometer_km: Number(this.vehicleForm.current_odometer_km) || 0,
            stnk_expiry_date: this.vehicleForm.stnk_expiry_date || '',
            kir_expiry_date: this.vehicleForm.kir_expiry_date || '',
            operational_status: this.vehicleForm.operational_status
          }
        });
        this.notify('Armada baru berhasil ditambahkan.', 'success');
        this.showAddVehicleModal = false;
        this.vehicleForm.plate_number = '';
        this.vehicleForm.brand_model = '';
        await Promise.all([this.loadFmsData(), this.loadDashboardSummary()]);
      } catch (err) {
        this.notify('Gagal tambah armada: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async toggleVehicleStatus(vhc, newStatus) {
      this.isLoading = true;
      try {
        await this.callApi('UPDATE', {
          table: 'Vehicles',
          id: vhc.vehicle_id,
          data: { operational_status: newStatus }
        });
        vhc.operational_status = newStatus;
        this.notify(`Status ${vhc.plate_number} diubah menjadi ${newStatus}.`, 'success');
        this.loadDashboardSummary();
      } catch (err) {
        this.notify('Gagal ubah status unit: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async submitNewDriver() {
      if (!this.driverForm.user_id || !this.driverForm.license_number) {
        this.notify('Pilih Akun User Driver dan isi Nomor SIM.', 'error');
        return;
      }
      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Drivers',
          data: {
            user_id: this.driverForm.user_id,
            license_type: this.driverForm.license_type,
            license_number: this.driverForm.license_number.trim(),
            license_expiry_date: this.driverForm.license_expiry_date || '',
            assigned_vehicle_id: this.driverForm.assigned_vehicle_id || '',
            driver_status: 'ACTIVE'
          }
        });
        this.notify('Profil Driver berhasil didaftarkan.', 'success');
        this.showAddDriverModal = false;
        this.driverForm.license_number = '';
        await this.loadFmsData();
      } catch (err) {
        this.notify('Gagal daftar driver: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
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

      const newOdo = Number(this.fuelForm.odometer_km);
      const liters = Number(this.fuelForm.liters);
      const vhc = this.vehicles.find((v) => v.vehicle_id === this.fuelForm.vehicle_id);
      const prevOdo = vhc ? Number(vhc.current_odometer_km || 0) : 0;
      const kmPerLiter = (prevOdo > 0 && newOdo > prevOdo && liters > 0)
        ? Number(((newOdo - prevOdo) / liters).toFixed(2))
        : 0;

      const reqPayload = {
        table: 'Fuel_Logs',
        data: {
          vehicle_id: this.fuelForm.vehicle_id,
          driver_id: this.session.user.user_id,
          manifest_id: '',
          fill_timestamp: new Date().toISOString(),
          odometer_km: newOdo,
          fuel_type: this.fuelForm.fuel_type,
          liters: liters,
          total_cost_idr: Number(this.fuelForm.total_cost_idr) || 0,
          receipt_photo_url: this.fuelForm.receipt_photo_base64 ? '[CAPTURED]' : '',
          km_per_liter_calc: kmPerLiter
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
        if (newOdo > prevOdo) {
          await this.callApi('UPDATE', {
            table: 'Vehicles',
            id: this.fuelForm.vehicle_id,
            data: { current_odometer_km: newOdo }
          });
        }
        this.notify(`Log BBM tersimpan${kmPerLiter > 0 ? ' (Rasio: ' + kmPerLiter + ' km/L)' : ''}.`, 'success');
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

    async submitMaintenanceLog() {
      if (!this.maintForm.vehicle_id || !this.maintForm.description) {
        this.notify('Pilih Armada dan isi Keterangan Servis/Pajak.', 'error');
        return;
      }
      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Maintenance_Schedules',
          data: {
            vehicle_id: this.maintForm.vehicle_id,
            maint_type: this.maintForm.maint_type,
            description: this.maintForm.description.trim(),
            trigger_odometer_km: Number(this.maintForm.trigger_odometer_km) || 0,
            scheduled_date: this.maintForm.scheduled_date,
            completed_date: this.maintForm.status === 'COMPLETED' ? new Date().toISOString().slice(0, 10) : '',
            vendor_workshop: this.maintForm.vendor_workshop.trim() || '-',
            cost_idr: Number(this.maintForm.cost_idr) || 0,
            status: this.maintForm.status
          }
        });
        this.notify('Jadwal / catatan maintenance berhasil disimpan.', 'success');
        this.maintForm.description = '';
        this.maintForm.cost_idr = 0;
        await this.loadFmsData();
      } catch (err) {
        this.notify('Gagal simpan maintenance: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    // ========================================================================
    // MODUL 5: ADMIN & MASTER
    // ========================================================================
    async loadUsersData() {
      const res = await this.callApi('READ', { table: 'Users' });
      this.users = res.data || [];
    },

    async submitNewUser() {
      const f = this.userForm;
      if (!f.username || !f.full_name || !f.password) {
        this.notify('Username, Nama Lengkap, dan Kata Sandi wajib diisi.', 'error');
        return;
      }
      this.isLoading = true;
      try {
        const passHash = await this.sha256Hex(f.password);
        await this.callApi('CREATE', {
          table: 'Users',
          data: {
            username: f.username.trim().toLowerCase(),
            full_name: f.full_name.trim(),
            email: f.email.trim() || '',
            password_hash: passHash,
            role_id: f.role_id,
            assigned_warehouse_id: f.assigned_warehouse_id,
            phone_wa: f.phone_wa.trim() || '',
            is_active: true,
            last_login_at: ''
          }
        });
        this.notify(`Akun ${f.username} berhasil dibuat!`, 'success');
        this.userForm.username = '';
        this.userForm.full_name = '';
        this.userForm.password = '';
        await this.loadUsersData();
      } catch (err) {
        this.notify('Gagal membuat user: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async toggleUserActive(usr) {
      const nextState = !(usr.is_active === true || String(usr.is_active).toUpperCase() === 'TRUE');
      this.isLoading = true;
      try {
        await this.callApi('UPDATE', {
          table: 'Users',
          id: usr.user_id,
          data: { is_active: nextState }
        });
        usr.is_active = nextState;
        this.notify(`Status akun ${usr.username} diperbarui.`, 'success');
      } catch (err) {
        this.notify('Gagal update user: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async submitNewBin() {
      const f = this.binForm;
      if (!f.bin_id || !f.rack_code) {
        this.notify('Kode Bin dan Kode Rak wajib diisi.', 'error');
        return;
      }
      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Bin_Locations',
          data: {
            bin_id: f.bin_id.toUpperCase().trim(),
            warehouse_id: f.warehouse_id,
            zone_type: f.zone_type,
            rack_code: f.rack_code.toUpperCase().trim(),
            max_capacity_cbm: Number(f.max_capacity_cbm) || 10,
            status: 'ACTIVE'
          }
        });
        this.notify(`Lokasi rak ${f.bin_id} berhasil ditambahkan.`, 'success');
        this.binForm.bin_id = '';
        this.binForm.rack_code = '';
        await this.loadMasterBase();
      } catch (err) {
        this.notify('Gagal tambah lokasi rak: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async submitNewRoute() {
      const f = this.routeForm;
      if (!f.route_name) {
        this.notify('Nama Rute wajib diisi.', 'error');
        return;
      }
      this.isLoading = true;
      try {
        const payload = {
          route_name: f.route_name.trim(),
          warehouse_id: f.warehouse_id,
          estimated_distance_km: Number(f.estimated_distance_km) || 0,
          estimated_duration_min: Number(f.estimated_duration_min) || 0,
          toll_allowance_idr: Number(f.toll_allowance_idr) || 0
        };
        if (f.route_id.trim()) payload.route_id = f.route_id.toUpperCase().trim();

        await this.callApi('CREATE', {
          table: 'Delivery_Routes',
          data: payload
        });
        this.notify(`Rute "${f.route_name}" berhasil ditambahkan.`, 'success');
        this.routeForm.route_id = '';
        this.routeForm.route_name = '';
        await this.loadTmsData();
      } catch (err) {
        this.notify('Gagal tambah rute: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async submitNewWarehouse() {
      const f = this.warehouseForm;
      if (!f.warehouse_id || !f.warehouse_name) {
        this.notify('Kode Cabang dan Nama Gudang wajib diisi.', 'error');
        return;
      }
      this.isLoading = true;
      try {
        await this.callApi('CREATE', {
          table: 'Warehouses',
          data: {
            warehouse_id: f.warehouse_id.toUpperCase().trim(),
            warehouse_name: f.warehouse_name.trim(),
            city: f.city.trim() || '-',
            address: f.address.trim() || '-',
            lat_long: f.lat_long.trim() || '',
            geofence_radius_m: Number(f.geofence_radius_m) || 150,
            status: 'ACTIVE'
          }
        });
        this.notify(`Cabang/Gudang ${f.warehouse_name} berhasil ditambahkan.`, 'success');
        this.warehouseForm.warehouse_id = '';
        this.warehouseForm.warehouse_name = '';
        this.warehouseForm.city = '';
        this.warehouseForm.address = '';
        await this.loadMasterBase();
      } catch (err) {
        this.notify('Gagal tambah gudang: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    async toggleWarehouseStatus(wh) {
      const nextStatus = wh.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      this.isLoading = true;
      try {
        await this.callApi('UPDATE', {
          table: 'Warehouses',
          id: wh.warehouse_id,
          data: { status: nextStatus }
        });
        wh.status = nextStatus;
        this.notify(`Status gudang ${wh.warehouse_id} diubah menjadi ${nextStatus}.`, 'success');
      } catch (err) {
        this.notify('Gagal update gudang: ' + err.message, 'error');
      } finally {
        this.isLoading = false;
      }
    },

    // ========================================================================
    // HELPERS
    // ========================================================================
    getPlateNumber(vehicleId) {
      const v = this.vehicles.find((x) => x.vehicle_id === vehicleId);
      return v ? v.plate_number : vehicleId;
    },

    getWarehouseName(whId) {
      const w = this.warehouses.find((x) => x.warehouse_id === whId);
      return w ? w.warehouse_name : whId;
    },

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

async loadMasterBase() {
      const safeRead = (tableName) =>
        this.callApi('READ', { table: tableName }).catch((err) => {
          console.warn(`Gagal baca tabel ${tableName}:`, err.message);
          return { data: [] };
        });

      const [skuRes, whRes, binRes, roleRes] = await Promise.all([
        safeRead('Items_SKU'),
        safeRead('Warehouses'),
        safeRead('Bin_Locations'),
        safeRead('Roles_RBAC')
      ]);

      this.skus = skuRes.data || [];
      this.warehouses = whRes.data || [];
      this.bins = binRes.data || [];
      this.roles = roleRes.data || [];
    },
