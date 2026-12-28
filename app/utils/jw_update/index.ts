// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import {Alert, Platform} from 'react-native';

import {logDebug, logWarning} from '@utils/log';

import {getJWUpdate, type JWUpdateManifest} from './manifest';

async function downloadAndInstall(update: JWUpdateManifest) {
    try {
        if (!FileSystem.cacheDirectory) {
            throw new Error('No writable cache directory');
        }
        const target = `${FileSystem.cacheDirectory}mattermost-jw-${update.versionCode}.apk`;
        await FileSystem.deleteAsync(target, {idempotent: true});
        const downloaded = await FileSystem.downloadAsync(update.apkUrl, target);
        const base64 = await FileSystem.readAsStringAsync(downloaded.uri, {encoding: FileSystem.EncodingType.Base64});
        const actualHash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, base64);
        if (actualHash.toLowerCase() !== update.sha256Base64.toLowerCase()) {
            await FileSystem.deleteAsync(downloaded.uri, {idempotent: true});
            throw new Error('The downloaded APK failed its integrity check');
        }
        const contentUri = await FileSystem.getContentUriAsync(downloaded.uri);
        await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
            data: contentUri,
            type: 'application/vnd.android.package-archive',
            flags: 1 | 0x10000000,
        });
    } catch (error) {
        logWarning('Mattermost-JW update download failed', error);
        Alert.alert('Update failed', error instanceof Error ? error.message : 'The update could not be downloaded.');
    }
}

export async function checkForJWUpdate() {
    if (Platform.OS !== 'android') {
        return;
    }
    try {
        const currentVersionCode = Number.parseInt(Application.nativeBuildVersion || '0', 10);
        const update = await getJWUpdate(currentVersionCode);
        if (!update) {
            logDebug('Mattermost-JW is up to date');
            return;
        }
        Alert.alert(
            'Mattermost-JW update available',
            `Version ${update.versionName} is ready. Android will ask you to approve the installation.`,
            [
                {text: 'Later', style: 'cancel'},
                {
                    text: 'Download & install',
                    onPress: () => {
                        downloadAndInstall(update);
                    },
                },
            ],
        );
    } catch (error) {
        // Update checks are deliberately non-blocking if GitHub or the network is unavailable.
        logWarning('Mattermost-JW update check failed', error);
    }
}
