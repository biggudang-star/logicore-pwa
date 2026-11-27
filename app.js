<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#0f172a" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <title>LogiCore Enterprise — WMS • TMS • FMS</title>
  <link rel="manifest" href="./manifest.json" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.14.3/dist/cdn.min.js"></script>
  <script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>
  <style>
    [x-cloak] { display: none !important; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  </style>
</head>
<body class="bg-slate-100 text-slate-800 antialiased" x-data="supplyChainApp()" x-init="init()">

  <!-- TOAST NOTIFICATION -->
  <div x-show="toast.show" x-transition x-cloak
       class="fixed top-4 right-4 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium flex items-center gap-2"
       :class="{
         'bg-emerald-600': toast.type === 'success',
         'bg-amber-600': toast.type === 'warning',
         'bg-rose-600': toast.type === 'error'
       }">
    <span x-text="toast.message"></span>
  </div>

  <!-- ===================================================================== -->
  <!-- 1. HALAMAN LOGIN                                                      -->
  <!-- ===================================================================== -->
  <template x-if="!session">
    <div class="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-8">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
        <div class="flex items-center justify-between mb-6">
          <div>
            <span class="inline-block px-2.5 py-1 text-xs font-bold tracking-wider uppercase bg-sky-100 text-sky-800 rounded-md">Enterprise Suite</span>
            <h1 class="text-2xl font-extrabold text-slate-900 mt-1">LogiCore PWA</h1>
            <p class="text-xs text-slate-500">Integrated WMS • TMS • FMS Platform</p>
          </div>
          <button @click="showConfigModal = !showConfigModal" title="Pengaturan URL API"
                  class="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>

        <!-- Panel Konfigurasi API (Opsional) -->
        <div x-show="showConfigModal" x-transition class="mb-5 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <p class="text-xs font-bold text-slate-700 uppercase">Endpoint Google Apps Script</p>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Web App URL (/exec)</label>
            <input type="text" x-model="apiUrl" placeholder="https://script.google.com/macros/s/.../exec"
                   class="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
          </div>
          <div>
            <label class="block text-xs text-slate-600 mb-1">API Key</label>
            <input type="password" x-model="apiKey"
                   class="w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-sky-500 outline-none" />
          </div>
          <button @click="saveApiConfig()" class="w-full py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg hover:bg-slate-700">
            Simpan Konfigurasi
          </button>
        </div>

        <!-- Error Alert -->
        <div x-show="loginError" class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs" x-text="loginError"></div>

        <!-- Form Login -->
        <form @submit.prevent="handleLogin()" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Username / NIK</label>
            <input type="text" x-model="loginForm.username" required placeholder="Contoh: admin"
                   class="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi</label>
            <input type="password" x-model="loginForm.password" required placeholder="••••••••"
                   class="w-full px-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-600 outline-none" />
          </div>
          <button type="submit" :disabled="loginLoading"
                  class="w-full py-3 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md transition">
            <span x-show="!loginLoading">Masuk ke Sistem</span>
            <span x-show="loginLoading">Memverifikasi...</span>
          </button>
        </form>
      </div>
    </div>
  </template>

  <!-- ===================================================================== -->
  <!-- 2. SHELL APLIKASI UTAMA (DESKTOP SIDEBAR + MOBILE BOTTOM BAR)         -->
  <!-- ===================================================================== -->
  <template x-if="session">
    <div class="min-h-screen flex flex-col md:flex-row pb-20 md:pb-0">

      <!-- DESKTOP SIDEBAR -->
      <aside class="hidden md:flex md:flex-col md:w-64 bg-slate-900 text-slate-200 shrink-0">
        <div class="p-5 border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 font-black">LC</div>
            <div>
              <h2 class="font-bold text-white text-base leading-tight">LogiCore</h2>
              <p class="text-[11px] text-slate-400">WMS • TMS • FMS</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 p-4 space-y-1.5">
          <template x-for="menu in availableMenus" :key="menu.id">
            <button @click="activeTab = menu.id"
                    class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition"
                    :class="activeTab === menu.id ? 'bg-sky-600 text-white shadow' : 'text-slate-300 hover:bg-slate-800'">
              <span x-text="menu.label"></span>
            </button>
          </template>
        </nav>

        <div class="p-4 border-t border-slate-800 text-xs space-y-2">
          <div class="bg-slate-800/80 p-3 rounded-xl">
            <p class="font-bold text-white truncate" x-text="session.user.full_name"></p>
            <p class="text-sky-400 font-medium" x-text="session.role?.role_name || session.user.role_id"></p>
            <p class="text-slate-400 mt-0.5" x-text="'Cabang: ' + session.user.assigned_warehouse_id"></p>
          </div>
          <button @click="logout()" class="w-full py-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 font-semibold">
            Keluar (Logout)
          </button>
        </div>
      </aside>

      <!-- MAIN CONTENT AREA -->
      <div class="flex-1 flex flex-col min-w-0">

        <!-- TOP HEADER -->
        <header class="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="md:hidden font-black text-slate-900 text-base">LogiCore</span>
            <!-- Status Online / Offline -->
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                  :class="isOnline ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'">
              <span class="w-2 h-2 rounded-full" :class="isOnline ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'"></span>
              <span x-text="isOnline ? 'Online' : 'Offline'"></span>
            </span>

            <!-- Badge Antrean Offline -->
            <button x-show="offlineQueue.length > 0" @click="flushOfflineQueue()"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-sm">
              <span x-text="offlineQueue.length + ' Antrean Offline'"></span>
            </button>
          </div>

          <!-- Indikator Terakhir Sync & Tombol Sync Sekarang (Admin) -->
          <div class="flex items-center gap-2 ml-auto">
            <div class="text-right hidden sm:block">
              <p class="text-[11px] text-slate-400 leading-none">Terakhir Sync Legacy</p>
              <p class="text-xs font-semibold text-slate-700" x-text="lastSyncTime"></p>
            </div>

            <button x-show="canTriggerSync" @click="triggerManualSync()" :disabled="isSyncingLegacy || !isOnline"
                    class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition">
              <svg class="w-3.5 h-3.5" :class="isSyncingLegacy ? 'animate-spin' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span x-text="isSyncingLegacy ? 'Syncing...' : 'Sync Sekarang'"></span>
            </button>

            <button @click="refreshAllData()" title="Refresh Data" class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600">
              <svg class="w-4 h-4" :class="isLoading ? 'animate-spin text-sky-600' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            <button @click="logout()" class="md:hidden px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold">
              Keluar
            </button>
          </div>
        </header>

        <!-- Info Sync Bar Khusus Mobile -->
        <div class="sm:hidden bg-slate-50 border-b border-slate-200 px-4 py-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span>Terakhir Sync: <strong class="text-slate-700" x-text="lastSyncTime"></strong></span>
          <span class="font-semibold text-sky-700" x-text="session.role?.role_name"></span>
        </div>

        <!-- ================================================================= -->
        <!-- CONTENT BODY                                                      -->
        <!-- ================================================================= -->
        <main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">

          <!-- TAB 1: DASHBOARD RINGKASAN -->
          <section x-show="activeTab === 'dashboard'" class="space-y-6">
            <div>
              <h1 class="text-xl font-bold text-slate-900">Ringkasan Operasional</h1>
              <p class="text-xs text-slate-500" x-text="'Cakupan Data: ' + summary.scope"></p>
            </div>

            <!-- KPI Grid -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p class="text-xs font-medium text-slate-500">Pending Picking (WMS)</p>
                <p class="text-2xl font-extrabold text-amber-600 mt-1" x-text="summary.wms.pending_pick_lines"></p>
                <p class="text-[11px] text-slate-400 mt-1" x-text="summary.wms.completed_pick_lines + ' baris selesai'"></p>
              </div>
              <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p class="text-xs font-medium text-slate-500">DO Siap Kirim (TMS)</p>
                <p class="text-2xl font-extrabold text-sky-600 mt-1" x-text="summary.tms.ready_to_ship"></p>
                <p class="text-[11px] text-slate-400 mt-1" x-text="summary.tms.in_transit + ' dalam perjalanan'"></p>
              </div>
              <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p class="text-xs font-medium text-slate-500">Performa OTIF</p>
                <p class="text-2xl font-extrabold text-emerald-600 mt-1" x-text="summary.tms.otif_pct + '%'"></p>
                <p class="text-[11px] text-slate-400 mt-1" x-text="summary.tms.delivered + ' DO terkirim'"></p>
              </div>
              <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p class="text-xs font-medium text-slate-500">Armada Operasional</p>
                <p class="text-2xl font-extrabold text-slate-800 mt-1" x-text="summary.fms.operational_vehicles + ' / ' + summary.fms.total_vehicles"></p>
                <p class="text-[11px] text-rose-500 mt-1" x-text="summary.fms.in_maintenance + ' unit servis'"></p>
              </div>
            </div>

            <!-- Panel Antrean Offline (Jika Ada) -->
            <div x-show="offlineQueue.length > 0" class="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-sm font-bold text-amber-900">Antrean Transaksi Offline (<span x-text="offlineQueue.length"></span>)</h3>
                <button @click="flushOfflineQueue()" :disabled="!isOnline || isFlushingQueue"
                        class="px-3 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg disabled:opacity-50">
                  Kirim Sekarang
                </button>
              </div>
              <ul class="space-y-1 text-xs text-amber-800">
                <template x-for="q in offlineQueue" :key="q.queue_id">
                  <li class="flex justify-between py-1 border-b border-amber-200/60">
                    <span x-text="q.label"></span>
                    <span class="text-amber-600" x-text="q.created_at"></span>
                  </li>
                </template>
              </ul>
            </div>
          </section>

          <!-- TAB 2: WMS (DAFTAR DO & SCAN PICKING) -->
          <section x-show="activeTab === 'wms'" class="space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 class="text-xl font-bold text-slate-900">Outbound Picking (WMS)</h1>
                <p class="text-xs text-slate-500">Scan barcode SKU atau konfirmasi pengambilan barang per DO</p>
              </div>
              <button @click="openScanner()"
                      class="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold rounded-xl shadow flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                <span>Scan Barcode / QR</span>
              </button>
            </div>

            <!-- Filter Bar -->
            <div class="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-2">
              <input type="text" x-model="pickSearch" placeholder="Cari No. DO, Kode SKU, atau Rak..."
                     class="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-sky-500" />
              <select x-model="pickStatusFilter" class="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                <option value="OPEN">Status: OPEN (Belum Pick)</option>
                <option value="STAGED">Status: STAGED (Selesai Pick)</option>
                <option value="ALL">Semua Status</option>
              </select>
            </div>

            <!-- Daftar Item Picking -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <template x-for="item in filteredPickList" :key="item.pick_id">
                <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700" x-text="'DO: ' + item.do_number"></span>
                      <h3 class="text-base font-extrabold text-slate-900 mt-1" x-text="item.sku_id"></h3>
                      <p class="text-xs text-slate-500" x-text="'Rak: ' + (item.source_bin_id || 'Default') + ' • Batch: ' + item.batch_lot_no"></p>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold"
                          :class="item.pick_status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'"
                          x-text="item.pick_status"></span>
                  </div>

                  <div class="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <div class="text-xs">
                      <span class="text-slate-500">Order:</span>
                      <strong class="text-slate-900 text-sm" x-text="item.qty_ordered"></strong>
                    </div>

                    <template x-if="item.pick_status === 'OPEN'">
                      <div class="flex items-center gap-2">
                        <input type="number" x-model="pickQuantities[item.pick_id]" min="1" :max="item.qty_ordered"
                               class="w-20 px-2.5 py-1.5 text-sm font-bold border border-slate-300 rounded-lg text-center" />
                        <button @click="confirmPickItem(item)"
                                class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg">
                          Konfirmasi Pick
                        </button>
                      </div>
                    </template>

                    <template x-if="item.pick_status !== 'OPEN'">
                      <span class="text-xs font-semibold text-emerald-700" x-text="'Terambil: ' + item.qty_picked + ' unit'"></span>
                    </template>
                  </div>
                </div>
              </template>
            </div>
          </section>

          <!-- TAB 3: TMS (MANIFEST & UPLOAD BUKTI KIRIM e-POD) -->
          <section x-show="activeTab === 'tms'" class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h1 class="text-xl font-bold text-slate-900">TMS & Bukti Serah Terima (e-POD)</h1>
                <p class="text-xs text-slate-500">Pelaporan pengiriman lapangan dengan kompresi foto otomatis</p>
              </div>
              <div class="flex rounded-xl bg-slate-200 p-1 text-xs font-bold">
                <button @click="tmsSubTab = 'pod'" class="px-3 py-1.5 rounded-lg transition"
                        :class="tmsSubTab === 'pod' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'">Input e-POD</button>
                <button @click="tmsSubTab = 'shipments'" class="px-3 py-1.5 rounded-lg transition"
                        :class="tmsSubTab === 'shipments' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'">Daftar DO</button>
              </div>
            </div>

            <!-- FORM SUBMIT e-POD -->
            <div x-show="tmsSubTab === 'pod'" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm max-w-2xl space-y-4">
              <h2 class="text-base font-bold text-slate-900 border-b pb-2">Form Elektronik Proof of Delivery</h2>

              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Nomor DO / Pengiriman *</label>
                <select x-model="podForm.shipment_id" @change="onSelectPodShipment()"
                        class="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white">
                  <option value="">-- Pilih DO Aktif --</option>
                  <template x-for="shp in activeShipmentsForPod" :key="shp.shipment_id">
                    <option :value="shp.shipment_id" x-text="shp.do_number + ' — ' + shp.customer_name"></option>
                  </template>
                </select>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Penerima di Toko *</label>
                  <input type="text" x-model="podForm.receiver_name" placeholder="Contoh: Bpk. Hendra"
                         class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Jabatan Penerima</label>
                  <input type="text" x-model="podForm.receiver_role"
                         class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Status Serah Terima</label>
                <select x-model="podForm.pod_status" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                  <option value="FULL_DELIVERED">FULL DELIVERED (Diterima Lengkap)</option>
                  <option value="PARTIAL_REJECT">PARTIAL REJECT (Tolak Sebagian)</option>
                  <option value="FULL_REJECT">FULL REJECT (Batal / Tutup)</option>
                </select>
              </div>

              <div x-show="podForm.pod_status !== 'FULL_DELIVERED'">
                <label class="block text-xs font-semibold text-rose-700 mb-1">Alasan Tolakan / Retur</label>
                <input type="text" x-model="podForm.reject_reason" placeholder="Contoh: Toko tutup / barang rusak"
                       class="w-full px-3 py-2 text-sm border border-rose-300 rounded-xl" />
              </div>

              <!-- Tangkap GPS -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Titik Koordinat GPS Lokasi</label>
                <div class="flex gap-2">
                  <input type="text" x-model="podForm.actual_lat_long" readonly placeholder="-6.261493, 107.084512"
                         class="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl" />
                  <button type="button" @click="captureGpsLocation()" :disabled="gettingGps"
                          class="px-3.5 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl">
                    <span x-text="gettingGps ? 'Mencari...' : 'Ambil GPS'"></span>
                  </button>
                </div>
              </div>

              <!-- Upload Foto + Kompresi Canvas -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Foto Bukti Serah Terima (Otomatis Kompres)</label>
                <input type="file" accept="image/*" capture="environment" @change="handlePodPhotoUpload($event)"
                       class="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-sky-50 file:text-sky-700" />
                <template x-if="podForm.photo_base64">
                  <img :src="podForm.photo_base64" class="mt-3 max-h-48 rounded-xl border border-slate-200 object-cover" />
                </template>
              </div>

              <button @click="submitPodForm()" :disabled="isLoading"
                      class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow">
                Kirim Bukti Pengiriman (e-POD)
              </button>
            </div>

            <!-- DAFTAR SHIPMENTS / DO -->
            <div x-show="tmsSubTab === 'shipments'" class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <template x-for="shp in shipments" :key="shp.shipment_id">
                <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <div class="flex justify-between items-start">
                    <div>
                      <span class="text-xs font-bold text-sky-700" x-text="shp.do_number"></span>
                      <h3 class="font-bold text-slate-900 text-sm mt-0.5" x-text="shp.customer_name"></h3>
                      <p class="text-xs text-slate-500 mt-1" x-text="shp.delivery_address"></p>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold"
                          :class="{
                            'bg-amber-100 text-amber-800': shp.shipment_status === 'READY_TO_SHIP',
                            'bg-sky-100 text-sky-800': shp.shipment_status === 'IN_TRANSIT' || shp.shipment_status === 'ASSIGNED',
                            'bg-emerald-100 text-emerald-800': shp.shipment_status === 'DELIVERED',
                            'bg-rose-100 text-rose-800': shp.shipment_status === 'FAILED_RETURN'
                          }"
                          x-text="shp.shipment_status"></span>
                  </div>
                </div>
              </template>
            </div>
          </section>

          <!-- TAB 4: FMS (LOG BBM & STATUS ARMADA) -->
          <section x-show="activeTab === 'fms'" class="space-y-6">
            <div>
              <h1 class="text-xl font-bold text-slate-900">Fleet Management (FMS)</h1>
              <p class="text-xs text-slate-500">Monitoring status unit armada dan pencatatan struk BBM</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <!-- Form Input BBM -->
              <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h2 class="text-base font-bold text-slate-900 border-b pb-2">Catat Pengisian BBM</h2>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Armada *</label>
                  <select x-model="fuelForm.vehicle_id" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                    <option value="">-- Pilih No. Polisi --</option>
                    <template x-for="v in vehicles" :key="v.vehicle_id">
                      <option :value="v.vehicle_id" x-text="v.plate_number + ' (' + v.vehicle_type + ')'"></option>
                    </template>
                  </select>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Odometer (KM) *</label>
                    <input type="number" x-model="fuelForm.odometer_km" placeholder="45210"
                           class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis BBM</label>
                    <select x-model="fuelForm.fuel_type" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white">
                      <option value="BIOSOLAR">Biosolar</option>
                      <option value="DEXLITE">Dexlite</option>
                      <option value="PERTALITE">Pertalite</option>
                      <option value="PERTAMAX">Pertamax</option>
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah Liter *</label>
                    <input type="number" step="0.1" x-model="fuelForm.liters" placeholder="25.5"
                           class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Total Biaya (Rp)</label>
                    <input type="number" x-model="fuelForm.total_cost_idr" placeholder="175000"
                           class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Foto Struk SPBU</label>
                  <input type="file" accept="image/*" capture="environment" @change="handleFuelPhotoUpload($event)"
                         class="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:font-semibold" />
                </div>
                <button @click="submitFuelLog()" class="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm rounded-xl">
                  Simpan Log BBM
                </button>
              </div>

              <!-- Daftar Status Armada -->
              <div class="lg:col-span-2 space-y-3">
                <h2 class="text-sm font-bold text-slate-700 uppercase">Status Unit Armada (<span x-text="vehicles.length"></span>)</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <template x-for="v in vehicles" :key="v.vehicle_id">
                    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
                      <div>
                        <h3 class="font-extrabold text-slate-900 text-base" x-text="v.plate_number"></h3>
                        <p class="text-xs text-slate-500" x-text="v.brand_model + ' • ' + v.vehicle_type"></p>
                        <p class="text-[11px] text-slate-400 mt-1" x-text="'Odometer: ' + v.current_odometer_km + ' km'"></p>
                      </div>
                      <span class="px-2.5 py-1 rounded-full text-xs font-bold"
                            :class="{
                              'bg-emerald-100 text-emerald-800': v.operational_status === 'AVAILABLE',
                              'bg-sky-100 text-sky-800': v.operational_status === 'ON_TRIP',
                              'bg-rose-100 text-rose-800': v.operational_status === 'IN_MAINTENANCE'
                            }"
                            x-text="v.operational_status"></span>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </section>

        </main>
      </div>

      <!-- =================================================================== -->
      <!-- MOBILE BOTTOM NAVIGATION BAR                                        -->
      <!-- =================================================================== -->
      <nav class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 flex justify-around py-2 px-1 shadow-lg">
        <template x-for="menu in availableMenus" :key="menu.id">
          <button @click="activeTab = menu.id"
                  class="flex-1 flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-bold transition"
                  :class="activeTab === menu.id ? 'text-sky-600 bg-sky-50' : 'text-slate-500'">
            <span x-text="menu.label"></span>
          </button>
        </template>
      </nav>

    </div>
  </template>

  <!-- ===================================================================== -->
  <!-- MODAL BARCODE SCANNER (html5-qrcode)                                  -->
  <!-- ===================================================================== -->
  <div x-show="scannerOpen" x-cloak class="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
      <div class="p-4 bg-slate-900 text-white flex items-center justify-between">
        <h3 class="font-bold text-sm">Scan Barcode / QR Produk</h3>
        <button @click="stopScanner()" class="text-xs px-2.5 py-1 bg-slate-700 rounded-lg">Tutup</button>
      </div>
      <div class="p-4">
        <div id="qr-reader" class="w-full rounded-xl overflow-hidden bg-black"></div>
        <p class="text-xs text-center text-slate-500 mt-3">Arahkan kamera ke barcode kemasan atau QR SKU</p>
      </div>
    </div>
  </div>

</body>
</html>
