# Details

Date : 2025-01-04 15:01:51

Directory /home/finnalfa/Documents/yanisDev/alfa_server_version/final_back_alfa_deploy

Total : 138 files,  46736 codes, 9917 comments, 5443 blanks, all 62096 lines

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)

## Files
| filename | language | code | comment | blank | total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [.dockerignore](/.dockerignore) | Ignore | 2 | 0 | 0 | 2 |
| [.env](/.env) | Properties | 3 | 3 | 0 | 6 |
| [Dockerfile](/Dockerfile) | Docker | 12 | 9 | 8 | 29 |
| [README.md](/README.md) | Markdown | 473 | 0 | 125 | 598 |
| [app.yaml](/app.yaml) | YAML | 1 | 0 | 0 | 1 |
| [babel.config.json](/babel.config.json) | JSON with Comments | 5 | 0 | 0 | 5 |
| [docker-compose.yml](/docker-compose.yml) | YAML | 43 | 1 | 4 | 48 |
| [generated/nexus.ts](/generated/nexus.ts) | TypeScript | 6,785 | 10 | 29 | 6,824 |
| [jsdoc.json](/jsdoc.json) | JSON | 11 | 0 | 1 | 12 |
| [logfile.log](/logfile.log) | Log | 1 | 0 | 1 | 2 |
| [package.json](/package.json) | JSON | 76 | 0 | 0 | 76 |
| [pnpm-lock.yaml](/pnpm-lock.yaml) | YAML | 3,790 | 0 | 1,140 | 4,930 |
| [prisma/dummy_data.js](/prisma/dummy_data.js) | JavaScript | 108 | 192 | 26 | 326 |
| [prisma/dummy_functions/initGame.js](/prisma/dummy_functions/initGame.js) | JavaScript | 76 | 25 | 3 | 104 |
| [prisma/dummy_functions/spot/index.js](/prisma/dummy_functions/spot/index.js) | JavaScript | 132 | 0 | 19 | 151 |
| [prisma/dummy_functions/updateFwdScore.js](/prisma/dummy_functions/updateFwdScore.js) | JavaScript | 0 | 0 | 1 | 1 |
| [prisma/dummy_functions/updateMmkScore.js](/prisma/dummy_functions/updateMmkScore.js) | JavaScript | 60 | 0 | 8 | 68 |
| [prisma/dummy_functions/updateSpotScore.js](/prisma/dummy_functions/updateSpotScore.js) | JavaScript | 132 | 0 | 19 | 151 |
| [prisma/migrations/20241223131116_/migration.sql](/prisma/migrations/20241223131116_/migration.sql) | MS SQL | 656 | 196 | 254 | 1,106 |
| [prisma/migrations/20241223131141_spot_views/migration.sql](/prisma/migrations/20241223131141_spot_views/migration.sql) | MS SQL | 1,146 | 70 | 52 | 1,268 |
| [prisma/migrations/20241223131357_mmk_views/migration.sql](/prisma/migrations/20241223131357_mmk_views/migration.sql) | MS SQL | 897 | 21 | 44 | 962 |
| [prisma/migrations/20241223131711_fwd_views/migration.sql](/prisma/migrations/20241223131711_fwd_views/migration.sql) | MS SQL | 1,442 | 84 | 47 | 1,573 |
| [prisma/migrations/20241224075941_fix_cross_spot_user_score_view/migration.sql](/prisma/migrations/20241224075941_fix_cross_spot_user_score_view/migration.sql) | MS SQL | 46 | 1 | 0 | 47 |
| [prisma/migrations/20241229144505_fix_spread/migration.sql](/prisma/migrations/20241229144505_fix_spread/migration.sql) | MS SQL | 1 | 1 | 1 | 3 |
| [prisma/seed.js](/prisma/seed.js) | JavaScript | 1,065 | 156 | 147 | 1,368 |
| [prisma/seed_team.js](/prisma/seed_team.js) | JavaScript | 98 | 1 | 7 | 106 |
| [prisma/seed_user.js](/prisma/seed_user.js) | JavaScript | 132 | 1 | 7 | 140 |
| [prisma_sqlite/client/default.d.ts](/prisma_sqlite/client/default.d.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [prisma_sqlite/client/default.js](/prisma_sqlite/client/default.js) | JavaScript | 1 | 0 | 0 | 1 |
| [prisma_sqlite/client/edge.d.ts](/prisma_sqlite/client/edge.d.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [prisma_sqlite/client/edge.js](/prisma_sqlite/client/edge.js) | JavaScript | 130 | 19 | 24 | 173 |
| [prisma_sqlite/client/index-browser.js](/prisma_sqlite/client/index-browser.js) | JavaScript | 124 | 19 | 23 | 166 |
| [prisma_sqlite/client/index.d.ts](/prisma_sqlite/client/index.d.ts) | TypeScript | 1,056 | 863 | 254 | 2,173 |
| [prisma_sqlite/client/index.js](/prisma_sqlite/client/index.js) | JavaScript | 146 | 21 | 29 | 196 |
| [prisma_sqlite/client/package.json](/prisma_sqlite/client/package.json) | JSON | 84 | 0 | 0 | 84 |
| [prisma_sqlite/client/runtime/edge-esm.js](/prisma_sqlite/client/runtime/edge-esm.js) | JavaScript | 25 | 1 | 7 | 33 |
| [prisma_sqlite/client/runtime/edge.js](/prisma_sqlite/client/runtime/edge.js) | JavaScript | 25 | 1 | 7 | 33 |
| [prisma_sqlite/client/runtime/index-browser.d.ts](/prisma_sqlite/client/runtime/index-browser.d.ts) | TypeScript | 260 | 20 | 86 | 366 |
| [prisma_sqlite/client/runtime/index-browser.js](/prisma_sqlite/client/runtime/index-browser.js) | JavaScript | 1 | 12 | 1 | 14 |
| [prisma_sqlite/client/runtime/index.d.ts](/prisma_sqlite/client/runtime/index.d.ts) | TypeScript | 1,631 | 371 | 301 | 2,303 |
| [prisma_sqlite/client/runtime/library.d.ts](/prisma_sqlite/client/runtime/library.d.ts) | TypeScript | 2,108 | 760 | 385 | 3,253 |
| [prisma_sqlite/client/runtime/library.js](/prisma_sqlite/client/runtime/library.js) | JavaScript | 102 | 14 | 29 | 145 |
| [prisma_sqlite/client/runtime/react-native.js](/prisma_sqlite/client/runtime/react-native.js) | JavaScript | 64 | 3 | 15 | 82 |
| [prisma_sqlite/client/runtime/wasm.js](/prisma_sqlite/client/runtime/wasm.js) | JavaScript | 26 | 1 | 7 | 34 |
| [prisma_sqlite/client/wasm.d.ts](/prisma_sqlite/client/wasm.d.ts) | TypeScript | 1 | 0 | 0 | 1 |
| [prisma_sqlite/client/wasm.js](/prisma_sqlite/client/wasm.js) | JavaScript | 124 | 19 | 23 | 166 |
| [prisma_sqlite/migrations/20230407114434_/migration.sql](/prisma_sqlite/migrations/20230407114434_/migration.sql) | MS SQL | 9 | 1 | 1 | 11 |
| [prisma_sqlite/migrations/20230430153035_init/migration.sql](/prisma_sqlite/migrations/20230430153035_init/migration.sql) | MS SQL | 12 | 11 | 1 | 24 |
| [prisma_sqlite/migrations/20230502094214_final/migration.sql](/prisma_sqlite/migrations/20230502094214_final/migration.sql) | MS SQL | 12 | 7 | 1 | 20 |
| [prisma_sqlite/migrations/20230508135229_nex/migration.sql](/prisma_sqlite/migrations/20230508135229_nex/migration.sql) | MS SQL | 6 | 1 | 1 | 8 |
| [prisma_sqlite/migrations/20230514121454_init/migration.sql](/prisma_sqlite/migrations/20230514121454_init/migration.sql) | MS SQL | 15 | 10 | 2 | 27 |
| [src/admin/auth/index.js](/src/admin/auth/index.js) | JavaScript | 443 | 82 | 46 | 571 |
| [src/admin/session/index.js](/src/admin/session/index.js) | JavaScript | 645 | 116 | 70 | 831 |
| [src/auth/index.js](/src/auth/index.js) | JavaScript | 178 | 243 | 19 | 440 |
| [src/auth/jwt.js](/src/auth/jwt.js) | JavaScript | 100 | 27 | 13 | 140 |
| [src/chat/index.js](/src/chat/index.js) | JavaScript | 2 | 0 | 3 | 5 |
| [src/chat/offre.js](/src/chat/offre.js) | JavaScript | 0 | 0 | 1 | 1 |
| [src/chat/simple.js](/src/chat/simple.js) | JavaScript | 65 | 0 | 4 | 69 |
| [src/constant/index.js](/src/constant/index.js) | JavaScript | 20 | 1 | 3 | 24 |
| [src/context.js](/src/context.js) | JavaScript | 862 | 155 | 70 | 1,087 |
| [src/context/bestMarket/fwd/index.js](/src/context/bestMarket/fwd/index.js) | JavaScript | 134 | 3 | 18 | 155 |
| [src/context/bestMarket/mmk/index.js](/src/context/bestMarket/mmk/index.js) | JavaScript | 153 | 47 | 19 | 219 |
| [src/context/bestMarket/spot/index.js](/src/context/bestMarket/spot/index.js) | JavaScript | 134 | 13 | 18 | 165 |
| [src/context/days/index.js](/src/context/days/index.js) | JavaScript | 7 | 1 | 3 | 11 |
| [src/context/index.js](/src/context/index.js) | JavaScript | 29 | 1 | 4 | 34 |
| [src/context/prisma/index.js](/src/context/prisma/index.js) | JavaScript | 7 | 0 | 3 | 10 |
| [src/context/pubsub/index.js](/src/context/pubsub/index.js) | JavaScript | 12 | 1 | 4 | 17 |
| [src/context/socketToken/index.js](/src/context/socketToken/index.js) | JavaScript | 164 | 0 | 2 | 166 |
| [src/currency/index.js](/src/currency/index.js) | JavaScript | 562 | 170 | 65 | 797 |
| [src/generated/nexus.ts](/src/generated/nexus.ts) | TypeScript | 1,522 | 10 | 29 | 1,561 |
| [src/graph/index.js](/src/graph/index.js) | JavaScript | 720 | 91 | 46 | 857 |
| [src/input/admin/index.js](/src/input/admin/index.js) | JavaScript | 37 | 64 | 12 | 113 |
| [src/input/fwd/index.js](/src/input/fwd/index.js) | JavaScript | 0 | 0 | 1 | 1 |
| [src/input/hedge/index.js](/src/input/hedge/index.js) | JavaScript | 21 | 12 | 4 | 37 |
| [src/input/index.js](/src/input/index.js) | JavaScript | 18 | 0 | 2 | 20 |
| [src/input/mmk/index.js](/src/input/mmk/index.js) | JavaScript | 13 | 7 | 3 | 23 |
| [src/input/session/index.js](/src/input/session/index.js) | JavaScript | 387 | 228 | 56 | 671 |
| [src/input/spot/index.js](/src/input/spot/index.js) | JavaScript | 10 | 9 | 3 | 22 |
| [src/input/team/index.js](/src/input/team/index.js) | JavaScript | 30 | 12 | 6 | 48 |
| [src/input/user/index.js](/src/input/user/index.js) | JavaScript | 13 | 9 | 2 | 24 |
| [src/market/forward/corporate/index.js](/src/market/forward/corporate/index.js) | JavaScript | 269 | 62 | 33 | 364 |
| [src/market/forward/direct/index.js](/src/market/forward/direct/index.js) | JavaScript | 208 | 51 | 25 | 284 |
| [src/market/forward/index.js](/src/market/forward/index.js) | JavaScript | 4 | 0 | 5 | 9 |
| [src/market/forward/negotiate/index.js](/src/market/forward/negotiate/index.js) | JavaScript | 389 | 65 | 41 | 495 |
| [src/market/hedge/index.js](/src/market/hedge/index.js) | JavaScript | 563 | 116 | 67 | 746 |
| [src/market/index.js](/src/market/index.js) | JavaScript | 399 | 3 | 14 | 416 |
| [src/market/mmk/admin/index.js](/src/market/mmk/admin/index.js) | JavaScript | 93 | 41 | 16 | 150 |
| [src/market/mmk/corporate/index.js](/src/market/mmk/corporate/index.js) | JavaScript | 301 | 65 | 36 | 402 |
| [src/market/mmk/direct/index.js](/src/market/mmk/direct/index.js) | JavaScript | 177 | 34 | 23 | 234 |
| [src/market/mmk/index.js](/src/market/mmk/index.js) | JavaScript | 5 | 0 | 2 | 7 |
| [src/market/mmk/negotiate/index.js](/src/market/mmk/negotiate/index.js) | JavaScript | 406 | 66 | 43 | 515 |
| [src/market/spot/admin/index.js](/src/market/spot/admin/index.js) | JavaScript | 129 | 44 | 24 | 197 |
| [src/market/spot/corporate/index.js](/src/market/spot/corporate/index.js) | JavaScript | 284 | 58 | 35 | 377 |
| [src/market/spot/direct/index.js](/src/market/spot/direct/index.js) | JavaScript | 177 | 63 | 31 | 271 |
| [src/market/spot/index.js](/src/market/spot/index.js) | JavaScript | 5 | 0 | 2 | 7 |
| [src/market/spot/negotiate/index.js](/src/market/spot/negotiate/index.js) | JavaScript | 371 | 63 | 44 | 478 |
| [src/market/swap/corporate/index.js](/src/market/swap/corporate/index.js) | JavaScript | 190 | 48 | 26 | 264 |
| [src/market/swap/direct/index.js](/src/market/swap/direct/index.js) | JavaScript | 132 | 46 | 23 | 201 |
| [src/market/swap/index.js](/src/market/swap/index.js) | JavaScript | 4 | 0 | 7 | 11 |
| [src/market/swap/negotiate/index.js](/src/market/swap/negotiate/index.js) | JavaScript | 218 | 48 | 28 | 294 |
| [src/news/index.js](/src/news/index.js) | JavaScript | 45 | 19 | 5 | 69 |
| [src/objects/fwd/index.js](/src/objects/fwd/index.js) | JavaScript | 1,279 | 511 | 73 | 1,863 |
| [src/objects/hedged/index.js](/src/objects/hedged/index.js) | JavaScript | 59 | 32 | 5 | 96 |
| [src/objects/index.js](/src/objects/index.js) | JavaScript | 13 | 1 | 2 | 16 |
| [src/objects/mmk/index.js](/src/objects/mmk/index.js) | JavaScript | 1,148 | 462 | 94 | 1,704 |
| [src/objects/session/index.js](/src/objects/session/index.js) | JavaScript | 1,276 | 443 | 62 | 1,781 |
| [src/objects/spot/index.js](/src/objects/spot/index.js) | JavaScript | 926 | 375 | 37 | 1,338 |
| [src/objects/swap/index.js](/src/objects/swap/index.js) | JavaScript | 204 | 94 | 24 | 322 |
| [src/rate/forward/index.js](/src/rate/forward/index.js) | JavaScript | 450 | 234 | 51 | 735 |
| [src/rate/index.js](/src/rate/index.js) | JavaScript | 8 | 0 | 2 | 10 |
| [src/rate/mmk/index.js](/src/rate/mmk/index.js) | JavaScript | 491 | 220 | 48 | 759 |
| [src/rate/spot/index.js](/src/rate/spot/index.js) | JavaScript | 687 | 240 | 82 | 1,009 |
| [src/schema.js](/src/schema.js) | JavaScript | 61 | 1 | 2 | 64 |
| [src/server.js](/src/server.js) | JavaScript | 174 | 106 | 23 | 303 |
| [src/session/index.js](/src/session/index.js) | JavaScript | 497 | 143 | 61 | 701 |
| [src/spread/index.js](/src/spread/index.js) | JavaScript | 26 | 13 | 4 | 43 |
| [src/subscription/index.js](/src/subscription/index.js) | JavaScript | 977 | 395 | 65 | 1,437 |
| [src/subscription/index2.js](/src/subscription/index2.js) | JavaScript | 0 | 700 | 35 | 735 |
| [src/team/index.js](/src/team/index.js) | JavaScript | 720 | 173 | 86 | 979 |
| [src/transactions/index.js](/src/transactions/index.js) | JavaScript | 156 | 38 | 8 | 202 |
| [src/upload/index.js](/src/upload/index.js) | JavaScript | 25 | 3 | 3 | 31 |
| [src/user/auth1/index.js](/src/user/auth1/index.js) | JavaScript | 472 | 179 | 88 | 739 |
| [src/user/auth2/index.js](/src/user/auth2/index.js) | JavaScript | 1,009 | 230 | 115 | 1,354 |
| [src/user/session/index.js](/src/user/session/index.js) | JavaScript | 285 | 69 | 15 | 369 |
| [src/utils/index.js](/src/utils/index.js) | JavaScript | 70 | 4 | 10 | 84 |
| [src/utils/types.js](/src/utils/types.js) | JavaScript | 1,231 | 47 | 87 | 1,365 |
| [tests/fwd/addFwdDirectTransaction.js](/tests/fwd/addFwdDirectTransaction.js) | JavaScript | 65 | 7 | 17 | 89 |
| [tests/fwd/addNegotiateFwd.js](/tests/fwd/addNegotiateFwd.js) | JavaScript | 0 | 0 | 1 | 1 |
| [tests/fwd/addUserFwdRate.js](/tests/fwd/addUserFwdRate.js) | JavaScript | 82 | 9 | 15 | 106 |
| [tests/fwd/createFwdCorporate.js](/tests/fwd/createFwdCorporate.js) | JavaScript | 0 | 0 | 1 | 1 |
| [tests/mmk/addMmkDirectTransaction.js](/tests/mmk/addMmkDirectTransaction.js) | JavaScript | 87 | 7 | 17 | 111 |
| [tests/mmk/addNegociateMmk.js](/tests/mmk/addNegociateMmk.js) | JavaScript | 71 | 7 | 18 | 96 |
| [tests/mmk/addUserMmkRate.js](/tests/mmk/addUserMmkRate.js) | JavaScript | 72 | 8 | 15 | 95 |
| [tests/mmk/createMmkCorporate.js](/tests/mmk/createMmkCorporate.js) | JavaScript | 66 | 10 | 18 | 94 |
| [tests/spot/addNegotiateSpot.js](/tests/spot/addNegotiateSpot.js) | JavaScript | 62 | 11 | 18 | 91 |
| [tests/spot/addSpotDirectTransaction.js](/tests/spot/addSpotDirectTransaction.js) | JavaScript | 54 | 8 | 13 | 75 |
| [tests/spot/addUserSpotRate.js](/tests/spot/addUserSpotRate.js) | JavaScript | 60 | 8 | 13 | 81 |
| [tests/spot/createSpotCorporate.js](/tests/spot/createSpotCorporate.js) | JavaScript | 59 | 10 | 16 | 85 |

[Summary](results.md) / Details / [Diff Summary](diff.md) / [Diff Details](diff-details.md)