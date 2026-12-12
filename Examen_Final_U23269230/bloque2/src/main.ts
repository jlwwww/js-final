import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { PanelComponent } from './panel.component';

bootstrapApplication(PanelComponent, { providers: [provideHttpClient()] })
  .catch(error => console.error(error));
