import { Component, computed, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth.store';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthStore);
  private route = inject(ActivatedRoute);

  form = this.fb.nonNullable.group({
    username: ['emilys', [Validators.required]],
    password: ['emilyspass', [Validators.required]],
  });

  isChecking = computed(() => this.auth.status() === 'checking');
  error = this.auth.error;

  async onSubmit() {
    if (this.form.invalid) return;

    const redirectTo = this.route.snapshot.queryParamMap.get('redirectTo') ?? '/';
    const { username, password } = this.form.getRawValue();
    await this.auth.login(username, password, redirectTo);
  }
}
