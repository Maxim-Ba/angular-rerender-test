import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Spliter } from '../widgets/splitter/spliter';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Spliter],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('angular-rerender-test');
}
