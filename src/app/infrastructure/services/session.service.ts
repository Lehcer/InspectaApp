import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
    providedIn: 'root'
})
export class SessionService {

    private readonly TOKEN_KEY = 'inspecta_token';

    async saveToken(token: string): Promise<void> {

        await Preferences.set({
            key: this.TOKEN_KEY,
            value: token
        });

    }

    async getToken(): Promise<string | null> {

        const result = await Preferences.get({
            key: this.TOKEN_KEY
        });

        return result.value;

    }

    async isAuthenticated(): Promise<boolean> {

        return Boolean(await this.getToken());

    }

    async logout(): Promise<void> {

        await Preferences.remove({
            key: this.TOKEN_KEY
        });

    }
}