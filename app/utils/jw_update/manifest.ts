// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

export const JW_UPDATE_FEED_URL = 'https://github.com/jw-gsl/mattermost-mobile/releases/latest/download/update.json';
export const JW_PACKAGE_NAME = 'dev.jameswhiting.mattermost';

export type JWUpdateManifest = {
    versionCode: number;
    versionName: string;
    packageName: string;
    apkUrl: string;
    sha256: string;
    sha256Base64: string;
};

type Fetcher = typeof fetch;

export async function getJWUpdate(currentVersionCode: number, fetcher: Fetcher = fetch): Promise<JWUpdateManifest | null> {
    const response = await fetcher(JW_UPDATE_FEED_URL, {headers: {Accept: 'application/json'}});
    if (!response.ok) {
        throw new Error(`Update feed returned HTTP ${response.status}`);
    }
    const update = await response.json() as Partial<JWUpdateManifest>;
    const valid = update.packageName === JW_PACKAGE_NAME &&
        Number.isInteger(update.versionCode) &&
        typeof update.versionName === 'string' &&
        typeof update.apkUrl === 'string' && update.apkUrl.startsWith('https://') &&
        typeof update.sha256 === 'string' && update.sha256.length === 64 &&
        typeof update.sha256Base64 === 'string' && update.sha256Base64.length === 64;
    if (!valid) {
        throw new Error('Update feed returned an invalid manifest');
    }
    return (update.versionCode as number) > currentVersionCode ? update as JWUpdateManifest : null;
}
