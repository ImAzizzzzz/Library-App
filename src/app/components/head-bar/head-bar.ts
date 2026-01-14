import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-head-bar',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './head-bar.html',
  styleUrl: './head-bar.css'
})
export class HeadBarComponent {
  title = 'Open Library';
}