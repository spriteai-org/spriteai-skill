# SpriteAI.io workflow details

## Uploads

Call `request_upload_url` for MCP. For REST use `POST /api/v1/files`. Send raw image bytes with the actual MIME type, bearer token and a new UUID in `Idempotency-Key`. Check `list_options.workflow.upload` for formats and size. Only send the intended image. Do not send multipart forms, private project files or remote URLs.

Pass the returned `id` as `file_id` with `name` to `upload_character`. The REST equivalent is `POST /characters` with `file_id`. Use a different UUID from the upload. A file import preserves its source. Four design alternatives require a text brief.

## Directions and poses

Quote `make_views` with `character`, the chosen `look` and `facings`. For individual views choose `quality` and set `max_credits` to the accepted price. For a pack, use the exact `pack` and corresponding directions from `character.viewPacks` and omit quality. A pack has a fixed price when views are missing. Inspect each new view before `approve_view`, one facing and UUID per call.

An east view can supply west by reflection when both are selected. The same rule applies to southeast and southwest, and northeast and northwest. Use `mirror: false` for asymmetric designs. Independently drawn sets can require all views. Use the actual quote.

Create a still pose with `add_pose`. Pass a ready pose image ID from `get_character` as `start_pose` or `end_pose` to `animate`. Use `add_look` for outfits. Keep the selected look ID throughout the workflow. For edits use `fix_frame` with the animation ID, facing, zero-based index, instruction and optional uploaded PNG mask.

## Animation options

- For RPG Maker MV or MZ set `motion: "walk"` and `rpg_format: "mz"`. XP uses `"xp"`. Approve south, east and north views. Omit facings, frames, mirror, custom poses and sound so the walking layout supplies its own settings. Check flipped details on the west row. Export with `engine: "rpgmaker"` and omit FPS.
- `sound: true` buys one synced WAV per move across its directions. Check `list_options.sound` for supported durations. Wait for `audioStatus` and inspect `audioSrc` on the job or animation. Re-export after the WAV is ready. Changing playback FPS can desynchronize sound.
- For a paid-plan batch, quote `start_batch` with `characters`, `motions`, `facings` and `pause_after_views: true` if views are missing. Use only compass directions for batches. For the original `as` view, use `animate` separately. Check the combination limit. Review `get_batch`, approve each required view, then quote `resume_batch` with the batch ID before continuing. Keep the remaining budget for the motion step.
- For non-RPG exports, `cell` controls output size and `fps` controls playback. Default timing preserves generated frame durations. Engine formats and optional `files` come from options.

## Items and world assets

Use `create_items` with a `names` array. Individual images are priced per item. Use `style: "pixel"` with `pixel_size` for the native grid. `size` controls the collection cell. For one Pro sheet, supply nine distinct names and `sheet: true`. Check the sheet-specific grids. For a sheet, read `cells` on the individual job receipt and download each available `file`. Check `list_items` for the matching entries after delivery. Inspect missing or flagged cells before import.

```json
{"names":["Pear","Apple","Plum","Lemon","Peach","Melon","Fig","Carrot","Turnip"],"sheet":true,"style":"pixel","pixel_size":32,"dry_run":true}
```

For `create_tileset`, `create_texture`, `create_background` or `create_ui_kit`, use `words`, optional `quality`, `style` and the exact per-tool schema. The tools accept different fields. Examples include tileset `view`, `layout` and `cell`, texture `size` and `maps`, and background `layers`. After completion use `export_world_asset` with `asset` set to the returned ID. Only promise features advertised by the running tool.
