import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { describeScore, FRAMINGS } from './channel-text';
import { Framing } from './channels.models';

/**
 * Os ajustes de um canal. Aprovação e nota mínima andam juntas: são as duas
 * respostas para "quanto confiar no automático".
 */
@Component({
  selector: 'cf-channel-settings-form',
  imports: [FormsModule, MatRadioButton, MatRadioGroup, MatSlider, MatSliderThumb, MatSlideToggle],
  templateUrl: './channel-settings-form.html',
  styleUrl: './channel-settings-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelSettingsForm {
  readonly requiresApproval = model.required<boolean>();
  readonly minViralityScore = model.required<number>();
  readonly framing = model.required<Framing>();
  readonly disabled = input(false);

  protected readonly framings = FRAMINGS;
  protected readonly scoreEffect = computed(() => describeScore(this.minViralityScore()));
}
