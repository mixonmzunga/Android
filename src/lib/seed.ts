import { db } from './db'
import { generateApiKey } from './auth'

async function seed() {
  console.log('🌱 Seeding database...')

  // Clean existing data (order matters for FK constraints)
  await db.webSession.deleteMany()
  await db.pairingSession.deleteMany()
  await db.notification.deleteMany()
  await db.activity.deleteMany()
  await db.setting.deleteMany()
  await db.ringtone.deleteMany()
  await db.musicTrack.deleteMany()
  await db.app.deleteMany()
  await db.photo.deleteMany()
  await db.file.deleteMany()
  await db.callLog.deleteMany()
  await db.message.deleteMany()
  await db.contact.deleteMany()
  await db.deviceCommand.deleteMany()
  await db.device.deleteMany()

  // ── Device ──
  const device = await db.device.create({
    data: {
      name: 'Samsung Galaxy S24',
      model: 'SM-S921B',
      androidVersion: '14',
      apiKey: 'dk_live_demo_samsung_galaxy_s24',
      status: 'online',
      battery: 87,
      storageUsed: 64,
      storageTotal: 256,
      ramUsed: 3.2,
      ramTotal: 8,
      wifiEnabled: true,
      bluetoothOn: true,
      networkType: '5G',
      lastSeen: new Date(),
    },
  })
  console.log(`  ✅ Device: ${device.name} (${device.id})`)

  // ── Contacts ──
  const contacts = await Promise.all([
    db.contact.create({ data: { deviceId: device.id, name: 'Alice Johnson', phone: '+1-555-0101', email: 'alice@email.com', favorite: true } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Bob Smith', phone: '+1-555-0102', email: 'bob@email.com', favorite: true } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Carol Williams', phone: '+1-555-0103', email: 'carol@email.com' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'David Brown', phone: '+1-555-0104', email: 'david@email.com' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Emma Davis', phone: '+1-555-0105', email: 'emma@email.com' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Frank Miller', phone: '+1-555-0106' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Grace Wilson', phone: '+1-555-0107', email: 'grace@email.com', favorite: true } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Henry Taylor', phone: '+1-555-0108' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Iris Anderson', phone: '+1-555-0109', email: 'iris@email.com' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Jack Thomas', phone: '+1-555-0110' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Kate Jackson', phone: '+1-555-0111', email: 'kate@email.com' } }),
    db.contact.create({ data: { deviceId: device.id, name: 'Leo White', phone: '+1-555-0112', email: 'leo@email.com' } }),
  ])
  console.log(`  ✅ Contacts: ${contacts.length}`)

  // ── Messages ──
  const messages = await Promise.all([
    db.message.create({ data: { deviceId: device.id, contactId: contacts[0].id, text: 'Hey! Are you coming to the meeting?', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[0].id, text: 'Yes, I will be there at 3pm', type: 'sent', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[0].id, text: 'Great! See you then 👍', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[1].id, text: 'Can you send me the report?', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[1].id, text: 'Sure, sending it now', type: 'sent', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[1].id, text: 'Got it, thanks!', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[2].id, text: 'Happy birthday! 🎂', type: 'sent', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[2].id, text: 'Thank you so much! 💕', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[3].id, text: 'The project deadline is Friday', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[4].id, text: 'Lunch at 12?', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[4].id, text: 'Sounds good! Where?', type: 'sent', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[4].id, text: 'That Italian place on 5th', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[5].id, text: 'Check your email', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[6].id, text: 'Flight confirmed for Monday', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[7].id, text: 'Need help with the setup', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[8].id, text: 'The concert was amazing!', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[9].id, text: 'Running late, 10 minutes', type: 'received', read: false } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[10].id, text: 'Did you see the news?', type: 'received', read: true } }),
    db.message.create({ data: { deviceId: device.id, contactId: contacts[11].id, text: 'Let me know when you are free', type: 'received', read: false } }),
  ])
  console.log(`  ✅ Messages: ${messages.length}`)

  // ── Files ──
  await Promise.all([
    db.file.create({ data: { deviceId: device.id, name: 'DCIM', path: '/sdcard/DCIM', type: 'folder' } }),
    db.file.create({ data: { deviceId: device.id, name: 'Download', path: '/sdcard/Download', type: 'folder' } }),
    db.file.create({ data: { deviceId: device.id, name: 'Documents', path: '/sdcard/Documents', type: 'folder' } }),
    db.file.create({ data: { deviceId: device.id, name: 'Music', path: '/sdcard/Music', type: 'folder' } }),
    db.file.create({ data: { deviceId: device.id, name: 'Pictures', path: '/sdcard/Pictures', type: 'folder' } }),
    db.file.create({ data: { deviceId: device.id, name: 'Android', path: '/sdcard/Android', type: 'folder' } }),
    db.file.create({ data: { deviceId: device.id, name: 'report_q4.pdf', path: '/sdcard/Documents/report_q4.pdf', size: 2457600, type: 'file', mimeType: 'application/pdf' } }),
    db.file.create({ data: { deviceId: device.id, name: 'budget_2024.xlsx', path: '/sdcard/Documents/budget_2024.xlsx', size: 1048576, type: 'file', mimeType: 'application/vnd.ms-excel' } }),
    db.file.create({ data: { deviceId: device.id, name: 'notes.txt', path: '/sdcard/Documents/notes.txt', size: 4096, type: 'file', mimeType: 'text/plain' } }),
    db.file.create({ data: { deviceId: device.id, name: 'presentation.pptx', path: '/sdcard/Documents/presentation.pptx', size: 5242880, type: 'file', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' } }),
    db.file.create({ data: { deviceId: device.id, name: 'IMG_20240415.jpg', path: '/sdcard/DCIM/IMG_20240415.jpg', size: 3145728, type: 'file', mimeType: 'image/jpeg' } }),
    db.file.create({ data: { deviceId: device.id, name: 'app_v2.apk', path: '/sdcard/Download/app_v2.apk', size: 52428800, type: 'file', mimeType: 'application/vnd.android.package-archive' } }),
    db.file.create({ data: { deviceId: device.id, name: 'vlc-player.apk', path: '/sdcard/Download/vlc-player.apk', size: 31457280, type: 'file', mimeType: 'application/vnd.android.package-archive' } }),
    db.file.create({ data: { deviceId: device.id, name: 'vacation_clip.mp4', path: '/sdcard/DCIM/vacation_clip.mp4', size: 157286400, type: 'file', mimeType: 'video/mp4' } }),
  ])
  console.log('  ✅ Files')

  // ── Photos ──
  await Promise.all([
    db.photo.create({ data: { deviceId: device.id, name: 'Sunset Beach', url: '/photos/sunset.jpg', size: 3145728, album: 'Vacation', width: 4032, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'City Skyline', url: '/photos/city.jpg', size: 2621440, album: 'Vacation', width: 3024, height: 4032 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Mountain Trail', url: '/photos/mountain.jpg', size: 3670016, album: 'Hiking', width: 4032, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Lake Reflection', url: '/photos/lake.jpg', size: 2867200, album: 'Hiking', width: 4032, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Coffee Shop', url: '/photos/coffee.jpg', size: 1572864, album: 'Daily', width: 3024, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Team Photo', url: '/photos/team.jpg', size: 2097152, album: 'Work', width: 4032, height: 2268 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Cat Sleeping', url: '/photos/cat.jpg', size: 1835008, album: 'Pets', width: 3024, height: 4032 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Night Sky', url: '/photos/nightsky.jpg', size: 4194304, album: 'Nature', width: 4032, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Food Platter', url: '/photos/food.jpg', size: 2097152, album: 'Daily', width: 3024, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Office Desk', url: '/photos/desk.jpg', size: 1572864, album: 'Work', width: 3024, height: 4032 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Dog Park', url: '/photos/dog.jpg', size: 2621440, album: 'Pets', width: 4032, height: 3024 } }),
    db.photo.create({ data: { deviceId: device.id, name: 'Sunrise', url: '/photos/sunrise.jpg', size: 3670016, album: 'Nature', width: 4032, height: 3024 } }),
  ])
  console.log('  ✅ Photos')

  // ── Call Logs ──
  await Promise.all([
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Alice Johnson', phoneNumber: '+1-555-0101', duration: 185, type: 'incoming' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Bob Smith', phoneNumber: '+1-555-0102', duration: 42, type: 'outgoing' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Carol Williams', phoneNumber: '+1-555-0103', duration: 0, type: 'missed' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'David Brown', phoneNumber: '+1-555-0104', duration: 312, type: 'incoming' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Emma Davis', phoneNumber: '+1-555-0105', duration: 67, type: 'outgoing' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Frank Miller', phoneNumber: '+1-555-0106', duration: 0, type: 'missed' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Grace Wilson', phoneNumber: '+1-555-0107', duration: 480, type: 'incoming' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Henry Taylor', phoneNumber: '+1-555-0108', duration: 95, type: 'outgoing' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Alice Johnson', phoneNumber: '+1-555-0101', duration: 23, type: 'outgoing' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Jack Thomas', phoneNumber: '+1-555-0110', duration: 0, type: 'missed' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Unknown', phoneNumber: '+1-555-9999', duration: 12, type: 'incoming' } }),
    db.callLog.create({ data: { deviceId: device.id, contactName: 'Kate Jackson', phoneNumber: '+1-555-0111', duration: 156, type: 'outgoing' } }),
  ])
  console.log('  ✅ Call Logs')

  // ── Apps ──
  await Promise.all([
    db.app.create({ data: { deviceId: device.id, name: 'WhatsApp', packageName: 'com.whatsapp', version: '2.24.5', size: 52428800, installed: true, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'Telegram', packageName: 'org.telegram', version: '10.8', size: 31457280, installed: true, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'Chrome', packageName: 'com.android.chrome', version: '124.0', size: 104857600, installed: true, system: true } }),
    db.app.create({ data: { deviceId: device.id, name: 'Gmail', packageName: 'com.google.android.gm', version: '2024.03', size: 52428800, installed: true, system: true } }),
    db.app.create({ data: { deviceId: device.id, name: 'Google Maps', packageName: 'com.google.android.apps.maps', version: '11.120', size: 73400320, installed: true, system: true } }),
    db.app.create({ data: { deviceId: device.id, name: 'YouTube', packageName: 'com.google.android.youtube', version: '19.10', size: 52428800, installed: true, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'Spotify', packageName: 'com.spotify.music', version: '8.9', size: 36700160, installed: true, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'Netflix', packageName: 'com.netflix.mediaclient', version: '8.90', size: 47185920, installed: false, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'Instagram', packageName: 'com.instagram.android', version: '315.0', size: 62914560, installed: true, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'TikTok', packageName: 'com.zhiliaoapp.musically', version: '33.0', size: 94371840, installed: false, system: false } }),
    db.app.create({ data: { deviceId: device.id, name: 'Settings', packageName: 'com.android.settings', version: '14', size: 10485760, installed: true, system: true } }),
    db.app.create({ data: { deviceId: device.id, name: 'Camera', packageName: 'com.android.camera', version: '14', size: 20971520, installed: true, system: true } }),
    db.app.create({ data: { deviceId: device.id, name: 'VLC Player', packageName: 'org.videolan.vlc', version: '3.5.4', size: 26214400, installed: true, system: false } }),
  ])
  console.log('  ✅ Apps')

  // ── Music Tracks ──
  await Promise.all([
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Midnight Dreams', artist: 'Luna Wave', album: 'Nocturnal', duration: 234, url: '/music/midnight.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Summer Vibes', artist: 'DJ Solar', album: 'Heatwave', duration: 198, url: '/music/summer.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Rainy Day', artist: 'Cloud Nine', album: 'Atmosphere', duration: 267, url: '/music/rainy.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Electric Pulse', artist: 'Neon Circuit', album: 'Voltage', duration: 312, url: '/music/electric.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Ocean Breeze', artist: 'Tidal Sound', album: 'Coastal', duration: 189, url: '/music/ocean.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'City Lights', artist: 'Metro Beats', album: 'Urban', duration: 245, url: '/music/city.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Forest Walk', artist: 'Nature FM', album: 'Serenity', duration: 356, url: '/music/forest.mp3' } }),
    db.musicTrack.create({ data: { deviceId: device.id, title: 'Starlight', artist: 'Cosmos', album: 'Galaxy', duration: 278, url: '/music/starlight.mp3' } }),
  ])
  console.log('  ✅ Music Tracks')

  // ── Ringtones ──
  await Promise.all([
    db.ringtone.create({ data: { deviceId: device.id, name: 'Digital Ring', duration: 15, category: 'default', url: '/ringtones/digital.mp3' } }),
    db.ringtone.create({ data: { deviceId: device.id, name: 'Soft Chime', duration: 12, category: 'notification', url: '/ringtones/chime.mp3' } }),
    db.ringtone.create({ data: { deviceId: device.id, name: 'Cosmic Bell', duration: 18, category: 'default', url: '/ringtones/cosmic.mp3' } }),
    db.ringtone.create({ data: { deviceId: device.id, name: 'Nature Call', duration: 20, category: 'alarm', url: '/ringtones/nature.mp3' } }),
    db.ringtone.create({ data: { deviceId: device.id, name: 'Retro Beep', duration: 10, category: 'notification', url: '/ringtones/retro.mp3' } }),
    db.ringtone.create({ data: { deviceId: device.id, name: 'Morning Glow', duration: 22, category: 'alarm', url: '/ringtones/morning.mp3' } }),
  ])
  console.log('  ✅ Ringtones')

  // ── Notifications ──
  await Promise.all([
    db.notification.create({ data: { deviceId: device.id, appName: 'File Transfer', title: 'File Transfer Complete', text: 'report.pdf has been uploaded successfully', type: 'success', read: false } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'App Manager', title: 'App Update', text: 'Chrome 124.0 is available', type: 'info', read: false } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'System', title: 'Storage Warning', text: 'Storage is 87% full. Consider cleaning up', type: 'warning', read: false } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'Backup', title: 'Backup Failed', text: 'WhatsApp backup could not be completed', type: 'error', read: true } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'System', title: 'Connection Lost', text: 'Device disconnected unexpectedly', type: 'error', read: true } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'Sync', title: 'Sync Complete', text: 'All files have been synced', type: 'success', read: true } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'WhatsApp', title: 'New Message', text: 'Alice: Hey! Are you coming to the meeting?', type: 'info', read: false } }),
    db.notification.create({ data: { deviceId: device.id, appName: 'Security', title: 'Login Attempt', text: 'New login from Chrome on Windows', type: 'warning', read: true } }),
  ])
  console.log('  ✅ Notifications')

  // ── Settings ──
  await Promise.all([
    db.setting.create({ data: { deviceId: device.id, key: 'auto_sync', value: 'true' } }),
    db.setting.create({ data: { deviceId: device.id, key: 'notifications', value: 'true' } }),
    db.setting.create({ data: { deviceId: device.id, key: 'dark_mode', value: 'false' } }),
    db.setting.create({ data: { deviceId: device.id, key: 'screenshot_quality', value: 'high' } }),
    db.setting.create({ data: { deviceId: device.id, key: 'connection_timeout', value: '30' } }),
    db.setting.create({ data: { deviceId: device.id, key: 'secure_connection', value: 'true' } }),
  ])
  console.log('  ✅ Settings')

  // ── Activities ──
  await Promise.all([
    db.activity.create({ data: { deviceId: device.id, text: 'Telegram v10.8 installed', icon: 'install', status: 'completed' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'report.pdf uploaded to /sdcard/Documents', icon: 'upload', status: 'completed' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'VLC Player installing… 65%', icon: 'download', status: 'pending' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'Files synced successfully', icon: 'sync', status: 'completed' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'Screenshot captured', icon: 'info', status: 'completed' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'WhatsApp backup failed', icon: 'upload', status: 'failed' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'App update available: Chrome', icon: 'download', status: 'pending' } }),
    db.activity.create({ data: { deviceId: device.id, text: 'Photo album "Vacation" created', icon: 'info', status: 'completed' } }),
  ])
  console.log('  ✅ Activities')

  // ── Web Session (demo) ──
  await db.webSession.create({
    data: {
      deviceId: device.id,
      token: 'demo_web_session_token',
      userAgent: 'Chrome/124.0',
      ip: '127.0.0.1',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
  })
  console.log('  ✅ Web Session (demo)')

  console.log('\n✅ Seed complete!')
  console.log(`\n📋 Demo Device ID: ${device.id}`)
  console.log('📋 Demo API Key: dk_live_demo_samsung_galaxy_s24')
  console.log('📋 Demo Web Token: demo_web_session_token')
}

seed().catch(console.error)
