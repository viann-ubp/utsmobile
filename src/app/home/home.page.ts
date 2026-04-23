import { Component, OnInit, inject } from '@angular/core'; 
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonItem, IonLabel, IonInput, IonButton, 
  IonList, IonListHeader, IonNote, IonIcon, IonProgressBar, 
  IonCard, IonCardContent, IonSegment, IonSegmentButton,
  AlertController, IonSpinner 
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { addIcons } from 'ionicons';
import { 
  playSharp, pauseSharp, refreshOutline, 
  checkmarkCircleOutline, timeOutline, bulb, bulbOutline,
  flagOutline, flameOutline, rocketOutline, cafeOutline,
  checkmarkDoneCircle, stopwatchOutline, stopwatch, 
  checkmarkDoneCircleOutline, flame 
} from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonProgressBar, IonCard, IonCardContent,
    IonItem, IonLabel, IonInput, IonButton, IonList, IonListHeader, IonNote, IonIcon,
    IonSegment, IonSegmentButton, IonSpinner, CommonModule, FormsModule
  ],
})
export class HomePage implements OnInit {
  private alertController = inject(AlertController);

  isWelcome: boolean = true;
  isFading: boolean = false; 

  timer: any;
  maxTime: number = 25 * 60; 
  timeLeft: number = this.maxTime;
  timerMode: string = 'fokus'; 
  isRunning: boolean = false;

  dailyTarget: number = 4;
  completedSessions: number = 0;
  totalFocusTime: number = 0; 
  
  currentQuote: string = "Siap untuk produktif?";
  quotes: string[] = [
    "Fokus adalah kunci keberhasilan.",
    "Bekerja keras dalam diam, biarkan suksesmu berbunyi.",
    "Jangan berhenti sampai kamu bangga.",
    "Disiplin adalah jembatan antara cita-cita."
  ];

  constructor() {
    addIcons({ 
      playSharp, pauseSharp, refreshOutline, 
      checkmarkCircleOutline, timeOutline, bulb, bulbOutline,
      flagOutline, flameOutline, rocketOutline, cafeOutline,
      checkmarkDoneCircle, stopwatchOutline, stopwatch,
      checkmarkDoneCircleOutline, flame
    });
  }

  ngOnInit() {
    this.loadData();
    
    const savedEnd = localStorage.getItem('timer_end');
    if (savedEnd) {
      const now = Date.now();
      const remaining = Math.round((parseInt(savedEnd) - now) / 1000);

      if (remaining > 0) {
        this.timeLeft = remaining;
        this.startTimer(); 
      } else {
        localStorage.removeItem('timer_end');
      }
    }

    setTimeout(() => {
      this.isFading = true; 
      setTimeout(() => {
        this.isWelcome = false; 
      }, 600);
    }, 2500);
  }

  startTimer() {
    if (this.isRunning) return;

    this.isRunning = true;

    const endTime = Date.now() + (this.timeLeft * 1000);
    localStorage.setItem('timer_end', endTime.toString());

    this.timer = setInterval(() => {
      const now = Date.now();
      const remaining = Math.round((endTime - now) / 1000);

      if (remaining >= 0) {
        this.timeLeft = remaining;
      } else {
        this.stopInterval();
        this.completeSession();
      }
    }, 1000);
  }

  async pauseTimer() {
    if (!this.isRunning) return;

    const alert = await this.alertController.create({
      header: 'Berhenti Sekarang?',
      message: 'Fokusmu sedang berjalan. Yakin ingin membatalkan sesi ini?',
      cssClass: 'custom-confirm-alert',
      buttons: [
        {
          text: 'TIDAK, LANJUT',
          role: 'cancel',
          cssClass: 'btn-continue'
        },
        {
          text: 'YA, BERHENTI',
          role: 'destructive',
          cssClass: 'btn-stop',
          handler: () => {
            this.stopInterval();
          }
        }
      ]
    });

    await alert.present();
  }

  stopInterval() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    this.isRunning = false;
    localStorage.removeItem('timer_end');
  }

  resetTimer() {
    this.stopInterval();
    this.setMode(this.timerMode);
  }

  async onModeChange(event: any) {
    const selectedMode = event.detail.value;

    if (this.isRunning && selectedMode !== this.timerMode) {
      const alert = await this.alertController.create({
        header: 'Ganti Mode?',
        message: 'Sesi fokus masih berjalan. Jika pindah sekarang, progres akan direset.',
        cssClass: 'custom-confirm-alert',
        backdropDismiss: false,
        buttons: [
          {
            text: 'BATAL',
            role: 'cancel',
            handler: () => {
              const segment = document.querySelector('ion-segment');
              if (segment) segment.value = this.timerMode;
            }
          },
          {
            text: 'YA, PINDAH',
            cssClass: 'btn-stop',
            handler: () => {
              this.setMode(selectedMode);
            }
          }
        ]
      });
      await alert.present();
    } else if (!this.isRunning) {
      this.setMode(selectedMode);
    }
  }

  setMode(mode: string) {
    this.stopInterval();
    this.timerMode = mode; 
    
    if (mode === 'fokus') this.maxTime = 25 * 60;
    else if (mode === 'istirahat') this.maxTime = 5 * 60;
    else if (mode === 'deep') this.maxTime = 50 * 60;
    
    this.timeLeft = this.maxTime;
  }

  async completeSession() {
    this.playAlarm(); 
    
    const alert = await this.alertController.create({
      header: 'Sesi Selesai!',
      subHeader: `Mode ${this.timerMode.toUpperCase()} berakhir`,
      message: 'Ambil nafas sejenak sebelum lanjut lagi.',
      cssClass: 'custom-alert',
      backdropDismiss: false,
      buttons: [
        {
          text: 'MANTAP!',
          handler: () => {
            this.handleNextStep();
          }
        }
      ]
    });

    await alert.present();
  }

  handleNextStep() {
    if (this.timerMode !== 'istirahat') {
      this.completedSessions++;
      this.totalFocusTime += Math.floor(this.maxTime / 60);
      this.saveData(); 
    }

    if (this.timerMode === 'fokus' || this.timerMode === 'deep') {
      this.setMode('istirahat');
      this.currentQuote = "Hebat! Istirahat dulu yuk.";
    } else {
      this.setMode('fokus');
      this.currentQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
    }
  }

  // 🔔 FIX ALARM DI SINI
  playAlarm() {
    try {
      const audio = new Audio('assets/sounds/alarm.mp3');
      audio.volume = 1.0;
      audio.play().then(() => {
        console.log('🔔 Alarm bunyi');
      }).catch(err => {
        console.log('Error play:', err);
      });

    } catch (e) {
      console.error("Error audio:", e);
    }
  }

  saveData() {
    localStorage.setItem('pomodoro_stats', JSON.stringify({
      sessions: this.completedSessions,
      time: this.totalFocusTime,
      target: this.dailyTarget
    }));
  }

  loadData() {
    const data = localStorage.getItem('pomodoro_stats');
    if (data) {
      const parsed = JSON.parse(data);
      this.completedSessions = parsed.sessions || 0;
      this.totalFocusTime = parsed.time || 0;
      this.dailyTarget = parsed.target || 4;
    }
  }

  async changeTarget() {
    const alert = await this.alertController.create({
      header: 'Set Target Harian',
      cssClass: 'custom-alert',
      inputs: [
        {
          name: 'newTarget',
          type: 'number',
          placeholder: 'Contoh: 8',
          value: this.dailyTarget
        }
      ],
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Simpan',
          handler: (data) => { 
            const val = parseInt(data.newTarget);
            if (!isNaN(val) && val > 0) {
              this.dailyTarget = val;
              this.saveData();
            }
          }
        }
      ]
    });

    await alert.present();
  }

  get progressCircle() {
    return (this.maxTime - this.timeLeft) / this.maxTime;
  }

  get targetProgress() {
    return Math.min(this.completedSessions / this.dailyTarget, 1);
  }

  get formattedTime() {
    const min = Math.floor(this.timeLeft / 60);
    const sec = this.timeLeft % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  }
}