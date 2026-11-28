import {Config} from '@remotion/cli/config';
// Mac（本番の書き出し）: GPUを使う。クラウド/Linux: ソフトウェア描画。
if (process.platform === 'darwin') {
  Config.setChromiumOpenGlRenderer('angle');
} else {
  Config.setChromiumOpenGlRenderer('swangle');
  Config.setBrowserExecutable(process.env.ZENYA_CHROME || '/usr/bin/google-chrome');
  Config.setConcurrency(2);
}
Config.setVideoImageFormat('jpeg');
