import { inject } from '@angular/core';

import {
    HttpInterceptorFn
} from '@angular/common/http';

import { from, switchMap } from 'rxjs';

import {
    SessionService
} from '../../infrastructure/services/session.service';

import { API_URL } from '../config/api.config';

export const authInterceptor: HttpInterceptorFn =
    (req, next) => {

        const session = inject(SessionService);

        if (
            !req.url.startsWith(API_URL + '/') ||
            req.url === API_URL + '/auth/login'
        ) {
            return next(req);
        }

        return from(session.getToken()).pipe(

            switchMap(token => {

                if (!token) {
                    return next(req);
                }

                const request = req.clone({
                    setHeaders: {
                        Authorization: `Bearer ${token}`
                    }
                });

                return next(request);

            })

        );

    };