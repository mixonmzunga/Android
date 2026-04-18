import { db } from './db'

async function seed() {
  console.log('🌱 Seeding database...')

  // Clean existing data
  await db.notification.deleteMany()
  await db.activity.deleteMany()
  await db.setting.deleteMany()
  await db.ringtone.deleteMany()
  await db.musicTrack.deleteMany()
  await db.videoItem.deleteMany()
  await db.photo.deleteMany()
  await db.app.deleteMany()
  await db.fileItem.deleteMany()
  await db.callLog.deleteMany()
  await db.message.deleteMany()
  await db.contact.deleteMany()
  await db.device.deleteMany()
  await db.qrSession.deleteMany()

  // Device
  await db.device.create({
    data: { name: 'Samsung Galaxy S24', model: 'SM-S921B', androidVer: '14', battery: 87, storageUsed: 64, storageTotal: 256, ramUsed: 3.2, ramTotal: 8 },
  })

  // Contacts
  const contacts = await Promise.all([
    db.contact.create({ data: { name: 'Alice Johnson', phone: '+1-555-0101', email: 'alice@email.com', favorite: true } }),
    db.contact.create({ data: { name: 'Bob Smith', phone: '+1-555-0102', email: 'bob@email.com', favorite: true } }),
    db.contact.create({ data: { name: 'Carol Williams', phone: '+1-555-0103', email: 'carol@email.com' } }),
    db.contact.create({ data: { name: 'David Brown', phone: '+1-555-0104', email: 'david@email.com' } }),
    db.contact.create({ data: { name: 'Emma Davis', phone: '+1-555-0105', email: 'emma@email.com' } }),
    db.contact.create({ data: { name: 'Frank Miller', phone: '+1-555-0106' } }),
    db.contact.create({ data: { name: 'Grace Wilson', phone: '+1-555-0107', email: 'grace@email.com', favorite: true } }),
    db.contact.create({ data: { name: 'Henry Taylor', phone: '+1-555-0108' } }),
    db.contact.create({ data: { name: 'Iris Anderson', phone: '+1-555-0109', email: 'iris@email.com' } }),
    db.contact.create({ data: { name: 'Jack Thomas', phone: '+1-555-0110' } }),
    db.contact.create({ data: { name: 'Kate Jackson', phone: '+1-555-0111', email: 'kate@email.com' } }),
    db.contact.create({ data: { name: 'Leo White', phone: '+1-555-0112', email: 'leo@email.com' } }),
  ])

  // Messages
  await Promise.all([
    db.message.create({ data: { contactId: contacts[0].id, text: 'Hey! Are you coming to the meeting?', type: 'received', read: false } }),
    db.message.create({ data: { contactId: contacts[0].id, text: 'Yes, I will be there at 3pm', type: 'sent', read: true } }),
    db.message.create({ data: { contactId: contacts[0].id, text: 'Great! See you then 👍', type: 'received', read: false } }),
    db.message.create({ data: { contactId: contacts[1].id, text: 'Can you send me the report?', type: 'received', read: false } }),
    db.message.create({ data: { contactId: contacts[1].id, text: 'Sure, sending it now', type: 'sent', read: true } }),
    db.message.create({ data: { contactId: contacts[2].id, text: 'Happy birthday! 🎂', type: 'sent', read: true } }),
    db.message.create({ data: { contactId: contacts[2].id, text: 'Thank you so much! 💕', type: 'received', read: true } }),
    db.message.create({ data: { contactId: contacts[3].id, text: 'The project deadline is Friday', type: 'received', read: false } }),
    db.message.create({ data: { contactId: contacts[4].id, text: 'Lunch at 12?', type: 'received', read: true } }),
    db.message.create({ data: { contactId: contacts[4].id, text: 'Sounds good! Where?', type: 'sent', read: true } }),
    db.message.create({ data: { contactId: contacts[5].id, text: 'Check your email', type: 'received', read: false } }),
    db.message.create({ data: { contactId: contacts[6].id, text: 'Flight confirmed for Monday', type: 'received', read: true } }),
    db.message.create({ data: { contactId: contacts[7].id, text: 'Need help with the setup', type: 'received', read: false } }),
    db.message.create({ data: { contactId: contacts[8].id, text: 'The concert was amazing!', type: 'received', read: true } }),
    db.message.create({ data: { contactId: contacts[9].id, text: 'Running late, 10 minutes', type: 'received', read: false } }),
  ])

  // Call Logs
  await Promise.all([
    db.callLog.create({ data: { contactId: contacts[0].id, duration: 185, type: 'incoming' } }),
    db.callLog.create({ data: { contactId: contacts[1].id, duration: 42, type: 'outgoing' } }),
    db.callLog.create({ data: { contactId: contacts[2].id, duration: 0, type: 'missed' } }),
    db.callLog.create({ data: { contactId: contacts[3].id, duration: 312, type: 'incoming' } }),
    db.callLog.create({ data: { contactId: contacts[4].id, duration: 67, type: 'outgoing' } }),
    db.callLog.create({ data: { contactId: contacts[5].id, duration: 0, type: 'missed' } }),
    db.callLog.create({ data: { contactId: contacts[6].id, duration: 480, type: 'incoming' } }),
    db.callLog.create({ data: { contactId: contacts[7].id, duration: 95, type: 'outgoing' } }),
    db.callLog.create({ data: { contactId: contacts[0].id, duration: 23, type: 'outgoing' } }),
    db.callLog.create({ data: { contactId: contacts[9].id, duration: 0, type: 'missed' } }),
  ])

  // Files
  await Promise.all([
    db.fileItem.create({ data: { name: 'DCIM', path: '/sdcard/DCIM', type: 'folder' } }),
    db.fileItem.create({ data: { name: 'Download', path: '/sdcard/Download', type: 'folder' } }),
    db.fileItem.create({ data: { name: 'Documents', path: '/sdcard/Documents', type: 'folder' } }),
    db.fileItem.create({ data: { name: 'Music', path: '/sdcard/Music', type: 'folder' } }),
    db.fileItem.create({ data: { name: 'Pictures', path: '/sdcard/Pictures', type: 'folder' } }),
    db.fileItem.create({ data: { name: 'report_q4.pdf', path: '/sdcard/Documents/report_q4.pdf', size: 2457600, type: 'file', mimeType: 'application/pdf' } }),
    db.fileItem.create({ data: { name: 'budget_2024.xlsx', path: '/sdcard/Documents/budget_2024.xlsx', size: 1048576, type: 'file', mimeType: 'application/vnd.ms-excel' } }),
    db.fileItem.create({ data: { name: 'notes.txt', path: '/sdcard/Documents/notes.txt', size: 4096, type: 'file', mimeType: 'text/plain' } }),
    db.fileItem.create({ data: { name: 'IMG_20240415.jpg', path: '/sdcard/DCIM/IMG_20240415.jpg', size: 3145728, type: 'file', mimeType: 'image/jpeg' } }),
    db.fileItem.create({ data: { name: 'app_v2.apk', path: '/sdcard/Download/app_v2.apk', size: 52428800, type: 'file', mimeType: 'application/vnd.android.package-archive' } }),
  ])

  // Apps
  await Promise.all([
    db.app.create({ data: { name: 'WhatsApp', packageId: 'com.whatsapp', version: '2.24.5', size: 52428800, installed: true, system: false } }),
    db.app.create({ data: { name: 'Telegram', packageId: 'org.telegram', version: '10.8', size: 31457280, installed: true, system: false } }),
    db.app.create({ data: { name: 'Chrome', packageId: 'com.android.chrome', version: '124.0', size: 104857600, installed: true, system: true } }),
    db.app.create({ data: { name: 'Gmail', packageId: 'com.google.android.gm', version: '2024.03', size: 52428800, installed: true, system: true } }),
    db.app.create({ data: { name: 'Google Maps', packageId: 'com.google.android.apps.maps', version: '11.120', size: 73400320, installed: true, system: true } }),
    db.app.create({ data: { name: 'YouTube', packageId: 'com.google.android.youtube', version: '19.10', size: 52428800, installed: true, system: false } }),
    db.app.create({ data: { name: 'Spotify', packageId: 'com.spotify.music', version: '8.9', size: 36700160, installed: true, system: false } }),
    db.app.create({ data: { name: 'Netflix', packageId: 'com.netflix.mediaclient', version: '8.90', size: 47185920, installed: false, system: false } }),
    db.app.create({ data: { name: 'Instagram', packageId: 'com.instagram.android', version: '315.0', size: 62914560, installed: true, system: false } }),
    db.app.create({ data: { name: 'TikTok', packageId: 'com.zhiliaoapp.musically', version: '33.0', size: 94371840, installed: false, system: false } }),
    db.app.create({ data: { name: 'Settings', packageId: 'com.android.settings', version: '14', size: 10485760, installed: true, system: true } }),
    db.app.create({ data: { name: 'Camera', packageId: 'com.android.camera', version: '14', size: 20971520, installed: true, system: true } }),
  ])

  // Photos
  await Promise.all([
    db.photo.create({ data: { name: 'Sunset Beach', url: '/photos/sunset.jpg', size: 3145728, album: 'Vacation', width: 4032, height: 3024 } }),
    db.photo.create({ data: { name: 'City Skyline', url: '/photos/city.jpg', size: 2621440, album: 'Vacation', width: 3024, height: 4032 } }),
    db.photo.create({ data: { name: 'Mountain Trail', url: '/photos/mountain.jpg', size: 3670016, album: 'Hiking', width: 4032, height: 3024 } }),
    db.photo.create({ data: { name: 'Coffee Shop', url: '/photos/coffee.jpg', size: 1572864, album: 'Daily', width: 3024, height: 3024 } }),
    db.photo.create({ data: { name: 'Team Photo', url: '/photos/team.jpg', size: 2097152, album: 'Work', width: 4032, height: 2268 } }),
    db.photo.create({ data: { name: 'Cat Sleeping', url: '/photos/cat.jpg', size: 1835008, album: 'Pets', width: 3024, height: 4032 } }),
    db.photo.create({ data: { name: 'Night Sky', url: '/photos/nightsky.jpg', size: 4194304, album: 'Nature', width: 4032, height: 3024 } }),
    db.photo.create({ data: { name: 'Food Platter', url: '/photos/food.jpg', size: 2097152, album: 'Daily', width: 3024, height: 3024 } }),
  ])

  // Videos
  await Promise.all([
    db.videoItem.create({ data: { name: 'Birthday Party', url: '/videos/birthday.mp4', size: 157286400, duration: 185 } }),
    db.videoItem.create({ data: { name: 'Beach Sunset', url: '/videos/beach.mp4', size: 209715200, duration: 45 } }),
    db.videoItem.create({ data: { name: 'Tutorial React', url: '/videos/tutorial.mp4', size: 314572800, duration: 1200 } }),
    db.videoItem.create({ data: { name: 'Concert Clip', url: '/videos/concert.mp4', size: 104857600, duration: 92 } }),
    db.videoItem.create({ data: { name: 'Cat Playing', url: '/videos/cat.mp4', size: 52428800, duration: 30 } }),
  ])

  // Music
  await Promise.all([
    db.musicTrack.create({ data: { title: 'Midnight Dreams', artist: 'Luna Wave', album: 'Nocturnal', duration: 234, url: '/music/midnight.mp3' } }),
    db.musicTrack.create({ data: { title: 'Summer Vibes', artist: 'DJ Solar', album: 'Heatwave', duration: 198, url: '/music/summer.mp3' } }),
    db.musicTrack.create({ data: { title: 'Rainy Day', artist: 'Cloud Nine', album: 'Atmosphere', duration: 267, url: '/music/rainy.mp3' } }),
    db.musicTrack.create({ data: { title: 'Electric Pulse', artist: 'Neon Circuit', album: 'Voltage', duration: 312, url: '/music/electric.mp3' } }),
    db.musicTrack.create({ data: { title: 'Ocean Breeze', artist: 'Tidal Sound', album: 'Coastal', duration: 189, url: '/music/ocean.mp3' } }),
    db.musicTrack.create({ data: { title: 'City Lights', artist: 'Metro Beats', album: 'Urban', duration: 245, url: '/music/city.mp3' } }),
    db.musicTrack.create({ data: { title: 'Forest Walk', artist: 'Nature FM', album: 'Serenity', duration: 356, url: '/music/forest.mp3' } }),
    db.musicTrack.create({ data: { title: 'Starlight', artist: 'Cosmos', album: 'Galaxy', duration: 278, url: '/music/starlight.mp3' } }),
  ])

  // Ringtones
  await Promise.all([
    db.ringtone.create({ data: { name: 'Digital Ring', artist: 'System', duration: 15, url: '/ringtones/digital.mp3', isDefault: true } }),
    db.ringtone.create({ data: { name: 'Soft Chime', artist: 'System', duration: 12, url: '/ringtones/chime.mp3' } }),
    db.ringtone.create({ data: { name: 'Cosmic Bell', artist: 'System', duration: 18, url: '/ringtones/cosmic.mp3' } }),
    db.ringtone.create({ data: { name: 'Nature Call', artist: 'System', duration: 20, url: '/ringtones/nature.mp3' } }),
    db.ringtone.create({ data: { name: 'Retro Beep', artist: 'System', duration: 10, url: '/ringtones/retro.mp3' } }),
  ])

  // Settings
  await Promise.all([
    db.setting.create({ data: { key: 'auto_sync', value: 'true' } }),
    db.setting.create({ data: { key: 'notifications', value: 'true' } }),
    db.setting.create({ data: { key: 'dark_mode', value: 'false' } }),
    db.setting.create({ data: { key: 'screenshot_quality', value: 'high' } }),
    db.setting.create({ data: { key: 'connection_timeout', value: '30' } }),
  ])

  // Activities
  await Promise.all([
    db.activity.create({ data: { text: 'Telegram v10.8 installed', icon: 'install', status: 'completed' } }),
    db.activity.create({ data: { text: 'report.pdf uploaded to /sdcard/Documents', icon: 'upload', status: 'completed' } }),
    db.activity.create({ data: { text: 'VLC Player installing… 65%', icon: 'download', status: 'pending' } }),
    db.activity.create({ data: { text: 'Files synced successfully', icon: 'sync', status: 'completed' } }),
    db.activity.create({ data: { text: 'Screenshot captured', icon: 'info', status: 'completed' } }),
    db.activity.create({ data: { text: 'WhatsApp backup failed', icon: 'upload', status: 'failed' } }),
    db.activity.create({ data: { text: 'App update available: Chrome', icon: 'download', status: 'pending' } }),
    db.activity.create({ data: { text: 'Photo album "Vacation" created', icon: 'info', status: 'completed' } }),
  ])

  // Notifications
  await Promise.all([
    db.notification.create({ data: { title: 'File Transfer Complete', message: 'report.pdf has been uploaded successfully', type: 'success', appName: 'File Transfer', read: false } }),
    db.notification.create({ data: { title: 'App Update', message: 'Chrome 124.0 is available', type: 'info', appName: 'App Manager', read: false } }),
    db.notification.create({ data: { title: 'Storage Warning', message: 'Storage is 87% full. Consider cleaning up', type: 'warning', appName: 'System', read: false } }),
    db.notification.create({ data: { title: 'Backup Failed', message: 'WhatsApp backup could not be completed', type: 'error', appName: 'Backup', read: true } }),
    db.notification.create({ data: { title: 'Connection Lost', message: 'Device disconnected unexpectedly', type: 'error', appName: 'System', read: true } }),
    db.notification.create({ data: { title: 'Sync Complete', message: 'All files have been synced', type: 'success', appName: 'Sync', read: true } }),
  ])

  console.log('✅ Seed complete!')
}

seed().catch(console.error)
