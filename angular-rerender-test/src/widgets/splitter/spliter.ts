import {
  AfterViewInit,
  Component,
  ElementRef,
  signal,
  ViewChild,
  HostListener,
  Renderer2
} from "@angular/core";

@Component({
  selector: "app-spliter",
  styleUrls: ["./spliter.scss"],
  template: `
    <div #upperContainer class="upper-container">
      <ng-content class="upper" select="[upper]"></ng-content>
    </div>
    <div #divider class="divider"></div>
    <div #lowerContainer class="lower-container">
      <ng-content class="downer" select="[lower]"></ng-content>
    </div>
  `
})
export class Spliter implements AfterViewInit {
  @ViewChild('divider') divider!: ElementRef<HTMLDivElement>;
  @ViewChild('upperContainer') upperContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('lowerContainer') lowerContainer!: ElementRef<HTMLDivElement>;

  isDown = signal(false);
  startY = 0;
  startUpperHeight = 400;
  fixedLowerHeight = 400; // Фиксированная высота нижнего элемента
  minUpperHeight = 100; // Минимальная высота верхнего элемента
  constructor(private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    // Устанавливаем начальные размеры
    this.updateLayout();

    this.divider.nativeElement.addEventListener('mousedown', (e: MouseEvent) => {
      e.preventDefault();
      this.startDragging(e.clientY);
    });
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isDown()) {
      this.handleDrag(event.clientY);
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    if (this.isDown()) {
      this.stopDragging();
    }
  }

  private startDragging(clientY: number): void {
    this.isDown.set(true);
    this.startY = clientY;
    this.startUpperHeight = this.upperContainer.nativeElement.offsetHeight;
 // Отключаем pointer-events для всех iframe в верхнем контейнере
    const iframes = this.upperContainer.nativeElement.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      this.renderer.setStyle(iframe, 'pointer-events', 'none');
    });
    // Добавляем класс для предотвращения выделения текста
    document.body.classList.add('no-select');
  }

  private handleDrag(clientY: number): void {
    const deltaY = clientY - this.startY;
    const newUpperHeight = Math.max(
      this.minUpperHeight,
      this.startUpperHeight + deltaY
    );

    this.upperContainer.nativeElement.style.height = `${newUpperHeight}px`;
    this.upperContainer.nativeElement.style.minHeight = `${newUpperHeight}px`;

    // Пересчитываем высоту нижнего контейнера
    this.updateLowerContainerHeight();
  }

  private stopDragging(): void {
    this.isDown.set(false);
     // Включаем pointer-events обратно для всех iframe
    const iframes = this.upperContainer.nativeElement.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      this.renderer.setStyle(iframe, 'pointer-events', 'auto');
    });
    document.body.classList.remove('no-select');
  }

  private updateLayout(): void {
    // Получаем высоту родительского контейнера
    const container = this.upperContainer.nativeElement.parentElement;
    if (!container) return;

    const containerHeight = container.clientHeight;
    const initialUpperHeight = containerHeight - this.fixedLowerHeight;

    // Устанавливаем начальную высоту верхнего контейнера
    this.upperContainer.nativeElement.style.height = `${Math.max(this.minUpperHeight, initialUpperHeight)}px`;
    this.upperContainer.nativeElement.style.minHeight = `${Math.max(this.minUpperHeight, initialUpperHeight)}px`;

    // Устанавливаем фиксированную высоту нижнего контейнера
    this.lowerContainer.nativeElement.style.height = `${this.fixedLowerHeight}px`;
    this.lowerContainer.nativeElement.style.minHeight = `${this.fixedLowerHeight}px`;
  }

  private updateLowerContainerHeight(): void {
    // Нижний контейнер всегда сохраняет фиксированную высоту
    this.lowerContainer.nativeElement.style.height = `${this.fixedLowerHeight}px`;
    this.lowerContainer.nativeElement.style.minHeight = `${this.fixedLowerHeight}px`;
  }
}
