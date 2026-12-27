import type { Case } from '@/types/models';

/**
 * Kasus utama: "Sungai Hitam di Desa Kami".
 *
 * Seluruh tokoh, tempat, dan peristiwa dalam cerita ini fiktif.
 * Data cerita sengaja dipisahkan dari komponen agar bisa diuji sebagai
 * data murni dan dipetakan ke tabel `cases`, `scenes`, dan `choices`
 * saat memakai Supabase (Fase 6).
 *
 * Peta percabangan:
 *   S1  --sebarkan video (dipercaya=false)----------> S2A -> E1 / S3
 *   S1  --diam demi pekerjaan ibu (dipercaya=false)--> S2B -> E2 / S3
 *   S1  --kumpulkan bukti dulu (dipercaya=true)------> S2C -> S3
 *   S3  --tutup pabrik------------------------------> E1
 *   S3  --tunggu tanpa tindakan sementara-----------> E3
 *   S3  --beri tenggat + periksa sumber lain--------> S4 -> E4 / E5 (true) / E6 (false)
 */
export const sungaiHitamCase: Case = {
  id: 'sungai-hitam-di-desa-kami',
  title: 'Sungai Hitam di Desa Kami',
  description:
    'Video viral menuduh pabrik tahu Pak Darto mencemari sungai. Warga terbelah, dan ibumu bekerja di pabrik itu. Apa yang akan kamu lakukan?',
  category: 'Lingkungan',
  coverImage: null,
  status: 'published',
  createdBy: 'sistem',
  createdAt: '2026-12-27T00:00:00.000Z',
  updatedAt: '2026-12-27T00:00:00.000Z',
  startSceneId: 'S1',
  scenes: [
    {
      id: 'S1',
      title: 'Video Viral',
      content:
        'Desa Kaliwangi mendadak ramai. Sebuah video memperlihatkan air Sungai Kaliwangi yang hitam pekat, lalu menyebut pabrik tahu Pak Darto sebagai penyebabnya. Video itu sudah dibagikan ratusan kali di grup kelas dan media sosial. Padahal, pabrik tahu itu mempekerjakan dua puluh warga desa, termasuk ibumu. Belum ada yang memeriksa apakah tuduhan dalam video itu benar. Kamu memegang ponsel, melihat notifikasi terus bermunculan, dan harus memutuskan sikapmu sekarang.',
      choices: [
        {
          id: 's1-sebarkan-video',
          text: 'Sebarkan video ke grup lain',
          description: 'Kamu ikut menyebarkan video agar masalah ini cepat ditangani.',
          nextSceneId: 'S2A',
          consequence: 'Video makin luas tersebar dan pabrik menjadi sasaran utama.',
          setFlags: { dipercaya: false },
        },
        {
          id: 's1-diam',
          text: 'Diam demi pekerjaan ibu',
          description:
            'Kamu memilih tidak ikut campur agar pabrik tempat ibumu bekerja tetap aman.',
          nextSceneId: 'S2B',
          consequence: 'Video terus beredar, tetapi kamu tidak ikut bersuara.',
          setFlags: { dipercaya: false },
        },
        {
          id: 's1-kumpulkan-bukti',
          text: 'Kumpulkan bukti dulu',
          description: 'Kamu ingin memeriksa kebenaran video sebelum menentukan sikap.',
          nextSceneId: 'S2C',
          consequence: 'Kamu mulai mencari data dan bertanya kepada orang-orang yang tahu.',
          setFlags: { dipercaya: true },
        },
      ],
    },
    {
      id: 'S2A',
      title: 'Pabrik Disegel',
      content:
        'Video yang kamu sebarkan mendapat tanggapan cepat. Petugas datang, memeriksa singkat, lalu menyegel pabrik tahu Pak Darto. Warga mengira masalah selesai. Namun seminggu kemudian, sungai belum juga jernih. Ibu kini di rumah tanpa penghasilan, dan beberapa tetangga mulai menyalahkanmu karena ikut menyebarkan video. Di sisi lain, warga yang dulu mendukungmu kini bingung mencari penyebab lain. Kamu berdiri di tepi sungai yang masih hitam dan harus menentukan langkah berikutnya.',
      choices: [
        {
          id: 's2a-desak-tutup',
          text: 'Tetap desak pabrik ditutup',
          description:
            'Menurutmu pabrik tetap harus ditutup meski belum terbukti sebagai satu-satunya pencemar.',
          nextSceneId: 'E1',
          consequence: 'Tekanan warga membuat pabrik berhenti beroperasi.',
        },
        {
          id: 's2a-minta-maaf-cari-bukti',
          text: 'Minta maaf dan cari bukti',
          description:
            'Kamu mengakui video itu belum tentu benar dan mengajak warga mencari penyebab lain.',
          nextSceneId: 'S3',
          consequence: 'Warga mulai terbuka untuk memeriksa sumber pencemar lain.',
        },
      ],
    },
    {
      id: 'S2B',
      title: 'Gatal di Tepi Sungai',
      content:
        'Kamu memilih diam. Membiarkan video itu berlalu terasa paling aman bagi pekerjaan ibu. Namun dua minggu kemudian, keluhan mulai muncul. Beberapa warga mengeluh kulit gatal setelah mencuci di sungai. Dika, anak Bu Rini yang baru berumur tujuh tahun, demam dan biduran setelah bermain di tepi air. Kini Bu Rini menangis di depan rumahmu, bertanya apakah sungai itu berbahaya. Kata-katamu tertahan. Kamu tahu sesuatu harus dilakukan, tetapi masih takut dampaknya bagi pekerjaan ibu.',
      choices: [
        {
          id: 's2b-tetap-diam',
          text: 'Tetap diam',
          description:
            'Kamu tetap tidak bersuara karena takut pabrik ditutup dan ibu kehilangan pekerjaan.',
          nextSceneId: 'E2',
          consequence: 'Tidak ada yang melapor atau memeriksa air sungai.',
        },
        {
          id: 's2b-akhirnya-bersuara',
          text: 'Akhirnya bersuara',
          description: 'Kamu menemui warga dan menceritakan kekhawatiranmu tentang air sungai.',
          nextSceneId: 'S3',
          consequence: 'Warga sepakat mencari tahu penyebab sebenarnya.',
        },
      ],
    },
    {
      id: 'S2C',
      title: 'Dituduh Membela Pabrik',
      content:
        'Kamu memilih mengumpulkan bukti sebelum bersikap. Namun belum sampai bukti lengkap, kabar itu sudah tersebar. Di grup kelas, ada yang menuduhmu sebagai anak pemilik pabrik, padahal jelas tidak. Ada pula yang menyebutmu pembela pencemar karena tidak ikut menyebarkan video. Beberapa teman menjauh, dan pandangan mereka terasa menyakitkan. Kamu tahu pabrik memang perlu diperiksa, tetapi menuduh tanpa bukti juga tidak adil. Sekarang kamu harus memilih cara menjelaskan sikapmu kepada orang lain.',
      choices: [
        {
          id: 's2c-temui-pak-darto',
          text: 'Temui Pak Darto',
          description: 'Kamu ingin mendengar penjelasan langsung dari pemilik pabrik.',
          nextSceneId: 'S3',
          consequence: 'Pak Darto bersedia diajak memeriksa kondisi sungai bersama.',
        },
        {
          id: 's2c-jelaskan-ke-warga',
          text: 'Jelaskan ke warga',
          description: 'Kamu mengumpulkan warga dan menjelaskan alasanmu mengumpulkan bukti.',
          nextSceneId: 'S3',
          consequence: 'Sebagian warga mulai memahami sikapmu.',
        },
      ],
    },
    {
      id: 'S3',
      title: 'Hasil Uji Air',
      content:
        'Bersama beberapa warga dan guru IPA, kamu mengirim sampel air ke laboratorium sekolah. Hasilnya mengejutkan. Air Sungai Kaliwangi memang tercemar, tetapi bukan hanya dari pabrik tahu. Ada saluran lain dari peternakan ayam dan bengkel motor di hulu yang juga membuang limbah. Warga terbelah: sebagian ingin pabrik langsung ditutup, sebagian ingin semua sumber diperiksa lebih dulu. Pak Darto menunggu keputusanmu, begitu pula warga yang mata pencahariannya bergantung pada pabrik. Kamu memegang hasil uji air itu dan harus menentukan sikap.',
      choices: [
        {
          id: 's3-tutup-pabrik',
          text: 'Tutup pabrik',
          description:
            'Kamu ingin pabrik ditutup sekarang juga, meskipun sumber limbah lain belum ditangani.',
          nextSceneId: 'E1',
          consequence:
            'Pabrik berhenti beroperasi, sementara sumber limbah lain belum terselesaikan.',
        },
        {
          id: 's3-tunggu-pemeriksaan',
          text: 'Tunggu semua sumber diperiksa tanpa tindakan sementara',
          description: 'Kamu ingin menunggu laporan lengkap sebelum ada tindakan apa pun.',
          nextSceneId: 'E3',
          consequence: 'Pemeriksaan semua sumber berjalan lambat tanpa tindakan sementara.',
        },
        {
          id: 's3-tenggat-dan-periksa',
          text: 'Beri tenggat pengolahan limbah dan periksa sumber lain',
          description:
            'Pabrik diberi batas waktu memperbaiki limbahnya sambil sumber lain ikut diperiksa.',
          nextSceneId: 'S4',
          consequence: 'Semua sepakat memberi tenggat, tetapi biaya pengolahan limbah belum jelas.',
        },
      ],
    },
    {
      id: 'S4',
      title: 'Siapa yang Menanggung Biaya?',
      content:
        'Pak Darto bersedia memperbaiki pengolahan limbah pabriknya dalam batas waktu yang disepakati. Namun ia membuka buku catatannya dengan wajah cemas. Membangun instalasi pengolahan air limbah membutuhkan biaya besar, sedangkan keuntungan pabrik tahu tidak sebesar yang dibayangkan warga. Jika semua biaya ditanggung sendiri, ia mungkin harus mengurangi pekerja. Warga dan pemerintah desa kini menunggu usulanmu. Kamu melihat ibu dan para pekerja lain duduk di barisan belakang, diam-diam menghitung nasib mereka.',
      choices: [
        {
          id: 's4-pemilik-menanggung',
          text: 'Pemilik pabrik menanggung sendiri',
          description: 'Pabrik menanggung seluruh biaya pengolahan limbah tanpa bantuan desa.',
          nextSceneId: 'E4',
          consequence: 'Pak Darto harus mencari cara menutup biaya pengolahan limbah.',
        },
        {
          id: 's4-bantuan-cicilan-dipercaya',
          text: 'Bantuan desa dan cicilan pabrik',
          description:
            'Pemerintah desa membantu sebagian biaya, sisanya dicicil pabrik secara bertahap.',
          nextSceneId: 'E5',
          consequence: 'Semua pihak menandatangani kesepakatan pembiayaan bersama.',
          conditions: [{ flag: 'dipercaya', equals: true }],
        },
        {
          id: 's4-bantuan-cicilan-tidak-dipercaya',
          text: 'Bantuan desa dan cicilan pabrik',
          description:
            'Pemerintah desa membantu sebagian biaya, sisanya dicicil pabrik secara bertahap.',
          nextSceneId: 'E6',
          consequence: 'Semua pihak menandatangani kesepakatan pembiayaan bersama.',
          conditions: [{ flag: 'dipercaya', equals: false }],
        },
      ],
    },
  ],
  endings: [
    {
      id: 'E1',
      title: 'Pabrik Tutup',
      content:
        'Pabrik tahu Pak Darto berhenti beroperasi. Aroma khas dan suara mesin yang biasa terdengar setiap pagi kini hilang. Dua puluh pekerja, termasuk ibumu, harus mencari penghasilan lain. Beberapa minggu kemudian, air Sungai Kaliwangi memang mulai membaik di dekat pabrik. Namun saluran dari peternakan dan bengkel di hulu masih membawa limbah, dan tidak ada yang menanganinya. Warga yang dulu bersorak kini saling mencari kesalahan. Kamu berdiri di jembatan, memandangi air yang belum sepenuhnya jernih, dan mulai memikirkan apa yang sebenarnya telah terjadi.',
      reflectionQuestion:
        'Apa yang akan terjadi jika keputusan besar diambil hanya berdasarkan satu video yang belum terbukti?',
    },
    {
      id: 'E2',
      title: 'Sungai Mati',
      content:
        'Kamu tetap diam, dan tidak ada yang bertindak. Keluhan gatal semakin banyak, terutama pada anak-anak yang tinggal dekat sungai. Ikan-ikan di Sungai Kaliwangi mulai ditemukan mengambang, dan airnya mengeluarkan bau yang makin menyengat. Bu Rini membawa Dika berobat ke puskesmas, sementara warga mulai saling menuduh. Pabrik tahu tetap beroperasi seperti biasa, tetapi sumber limbah lain juga terus mengalir. Konflik pecah di pertemuan desa. Kamu duduk di sudut ruangan, menyadari bahwa diam ternyata bukan berarti aman.',
      reflectionQuestion: 'Sampai kapan diam masih bisa disebut pilihan yang aman?',
    },
    {
      id: 'E3',
      title: 'Janji Tanpa Akhir',
      content:
        'Pemeriksaan semua sumber limbah berjalan sangat lambat. Setiap minggu ada saja alasan untuk menunda: surat izin belum keluar, petugas belum turun, atau anggaran belum tersedia. Sementara itu, tidak ada tindakan sementara yang diambil. Warga yang tinggal di dekat sungai tetap mengeluh gatal-gatal, dan Dika harus kembali berobat. Pabrik tahu masih beroperasi, peternakan dan bengkel di hulu juga begitu. Kamu menunggu hasil yang tak kunjung datang. Janji untuk memeriksa semuanya dengan adil perlahan berubah menjadi alasan untuk tidak melakukan apa-apa.',
      reflectionQuestion:
        'Kapan menunggu kepastian berubah menjadi membiarkan masalah terus berlanjut?',
    },
    {
      id: 'E4',
      title: 'Sungai Jernih, Dapur Sepi',
      content:
        'Pak Darto menanggung seluruh biaya pengolahan limbah. Ia memasang instalasi sederhana dan air buangan pabriknya perlahan membaik. Namun biaya sebesar itu harus ditutup dengan cara lain. Sebagian pekerja diberhentikan, dan jam kerja yang lain dikurangi. Ibu kini hanya bekerja tiga hari dalam seminggu. Sungai Kaliwangi memang mulai terlihat lebih jernih di sekitar pabrik, meski sumber limbah di hulu masih perlu ditangani. Dapur-dapur warga yang bergantung pada pabrik kini lebih sepi. Kamu melihat air yang membaik dan meja makan yang berubah.',
      reflectionQuestion:
        'Siapa yang seharusnya ikut menanggung biaya ketika lingkungan membaik tetapi penghasilan warga berkurang?',
    },
    {
      id: 'E5',
      title: 'Pulih Bersama',
      content:
        'Desa dan pabrik menyepakati pembiayaan bersama. Dana desa membantu sebagian biaya instalasi, sisanya dicicil Pak Darto setiap bulan. Karena sejak awal kamu mengumpulkan bukti dan melibatkan banyak pihak, warga percaya pada proses ini. Mereka ikut membentuk kelompok pengawas air yang memeriksa sungai setiap minggu dan mencatat hasilnya secara terbuka. Peternakan serta bengkel di hulu juga diminta mengolah limbahnya. Setahun kemudian, Sungai Kaliwangi mulai pulih bertahap, dan pabrik tetap mempekerjakan ibu. Kamu melihat perubahan itu berawal dari bukti yang dipercaya bersama.',
      reflectionQuestion:
        'Bagaimana kepercayaan warga bisa membuat pemulihan lingkungan bertahan lebih lama?',
    },
    {
      id: 'E6',
      title: 'Damai yang Rapuh',
      content:
        'Desa dan pabrik akhirnya menandatangani kesepakatan pembiayaan bersama. Dana desa membantu sebagian biaya, sisanya dicicil Pak Darto. Sungai Kaliwangi perlahan membaik, dan ibu tetap bekerja di pabrik. Namun ingatan warga masih panjang. Sebagian orang menganggapmu sebagai pembela pabrik, sementara yang lain mencurigai kesepakatan itu hanya menguntungkan pemilik usaha. Pengawas air bentukan warga sulit mendapat sukarelawan. Setiap pertemuan desa terasa dingin. Pemulihan sungai berjalan, tetapi kepercayaan di antara warga belum benar-benar pulih.',
      reflectionQuestion:
        'Apa yang membuat sebuah kesepakatan bertahan, bukan hanya di atas kertas tetapi juga di antara warga?',
    },
  ],
};
