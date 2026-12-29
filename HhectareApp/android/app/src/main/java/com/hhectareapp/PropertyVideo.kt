package com.hhectareapp

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.MediaController
import android.widget.ProgressBar
import android.widget.VideoView
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ViewManager

class PropertyVideoPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(PropertyVideo(context))
  override fun createViewManagers(context: ReactApplicationContext) =
      emptyList<ViewManager<*, *>>()
}

class PropertyVideo(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "PropertyVideo"

  @ReactMethod
  fun play(url: String, promise: Promise) {
    val activity = reactApplicationContext.currentActivity
    val uri = Uri.parse(url)
    if (activity == null || uri.scheme !in listOf("https", "http", "file", "content")) {
      promise.reject("VIDEO", "Cannot open video")
      return
    }
    try {
      activity.startActivity(Intent(activity, PropertyVideoActivity::class.java).setData(uri))
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("VIDEO", e)
    }
  }
}

class PropertyVideoActivity : Activity() {
  private lateinit var video: VideoView

  override fun onCreate(state: Bundle?) {
    super.onCreate(state)
    val root = FrameLayout(this)
    root.setBackgroundColor(Color.BLACK)
    video = VideoView(this)
    val progress = ProgressBar(this)
    root.addView(video, FrameLayout.LayoutParams(-1, -1, Gravity.CENTER))
    root.addView(progress, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER))
    setContentView(root)
    val controls = MediaController(this)
    controls.setAnchorView(video)
    video.setMediaController(controls)
    video.setOnPreparedListener {
      progress.visibility = View.GONE
      controls.show(3000)
    }
    video.setOnErrorListener { _, _, _ ->
      progress.visibility = View.GONE
      if (!isFinishing) {
        AlertDialog.Builder(this)
          .setMessage("Video unavailable. Check your connection or ask the seller for a new file.")
          .setPositiveButton("Close") { _, _ -> finish() }
          .setOnCancelListener { finish() }
          .show()
      }
      true
    }
    video.setVideoURI(intent.data)
    video.seekTo(state?.getInt("position") ?: 0)
    video.start()
  }

  override fun onSaveInstanceState(out: Bundle) {
    out.putInt("position", video.currentPosition)
    super.onSaveInstanceState(out)
  }

  override fun onPause() {
    video.pause()
    super.onPause()
  }

  override fun onDestroy() {
    video.stopPlayback()
    super.onDestroy()
  }
}
