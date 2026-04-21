<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, user-scalable=0, minimal-ui">
    <title>360 Viewer</title>
    <meta name="app-url" content="{{route('home')}}/">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" rel="stylesheet">
    @vite(['resources/scss/app.scss', 'resources/js/app.js', 'resources/js/script.js',
    'resources/js/navigate.js', 'resources/js/hotspots.js', 'resources/js/add.js', 'resources/css/style.css',
    'resources/js/buttons.js',
    ])
</head>

<body>
    <div id="hotspots-container"></div>
    <div class="p-4 fixed-bottom">
        <div class="row g-1">
            <div class="col-auto">
                <button id="fullscreenBtn" class="btn btn-light">
                    <i class="fas fa-expand"></i>
                </button>
            </div>
            <div class="col-auto">
                <button id="gyroBtn" class="btn btn-light">
                    <i class="fas fa-group-arrows-rotate"></i>
                </button>
            </div>
            <div class="col-auto d-none">
                <button id="saveBtn" class="btn btn-light">
                    <i class="fas fa-save"></i>
                </button>
            </div>
            <div class="col-auto d-none">
                <button onclick="navigateTo(1)" class="btn btn-light">
                    <i class="fas fa-refresh"></i>
                </button>
            </div>
            <!-- <div class="col-auto">
                <button id="loadBtn" class="btn btn-light">
                    <i class="fas fa-upload"></i>
                </button>
                <input type="file" id="fileInput" accept=".json" hidden>
            </div> -->
        </div>
    </div>
    <div class="modal fade" id="hotspotModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Nuevo Hotspot</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">

                    <input type="hidden" id="yawInput">
                    <input type="hidden" id="pitchInput">

                    <div class="mb-3">
                        <label>Título</label>
                        <input type="text" id="titleInput" class="form-control">
                    </div>

                    <div class="mb-3">
                        <label>Descripción</label>
                        <textarea id="descInput" class="form-control"></textarea>
                    </div>

                    <div class="mb-3">
                        <label>Tipo</label>
                        <select id="typeInput" class="form-select">
                            <option value="info">Info</option>
                            <option value="navigation">Navigation</option>
                        </select>
                    </div>

                    <div class="mb-3 d-none" id="routeContainer">
                        <label>Ruta</label>
                        <input type="text" id="routeInput" class="form-control">
                    </div>

                </div>

                <div class="modal-footer">
                    <button class="btn btn-primary" id="saveHotspotBtn">Guardar</button>
                </div>

            </div>
        </div>
    </div>
    <div id="fadeOverlay"></div>

</body>

</html>