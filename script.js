// Générateur d'Axe Gradué - JavaScript
class AxisGenerator {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.currentLatexCode = '';
        this.setupEventListeners();
    }

    setupEventListeners() {
        const generateBtn = document.getElementById('generateBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const downloadLatexBtn = document.getElementById('downloadLatexBtn');
        const compilePdfBtn = document.getElementById('compilePdfBtn');
        const copyLatexBtn = document.getElementById('copyLatexBtn');
        
        generateBtn.addEventListener('click', () => this.generateAxis());
        downloadBtn.addEventListener('click', () => this.downloadImage());
        downloadLatexBtn.addEventListener('click', () => this.downloadLatex());
        compilePdfBtn.addEventListener('click', () => this.compileLatex());
        copyLatexBtn.addEventListener('click', () => this.copyLatexCode());
        
        // Gestion des onglets
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Auto-génération lors du changement des paramètres
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('change', () => this.generateAxis());
            input.addEventListener('input', () => {
                if (input.type === 'range' || input.type === 'number') {
                    this.generateAxis();
                }
            });
        });
    }

    getParameters() {
        return {
            minValue: parseFloat(document.getElementById('minValue').value),
            maxValue: parseFloat(document.getElementById('maxValue').value),
            mainStep: parseFloat(document.getElementById('mainStep').value),
            subStep: parseFloat(document.getElementById('subStep').value),
            axisLength: parseInt(document.getElementById('axisLength').value),
            showLabels: document.getElementById('showLabels').checked,
            showArrow: document.getElementById('showArrow').checked,
            axisColor: document.getElementById('axisColor').value,
            latexMatch: document.getElementById('latexMatch').checked
        };
    }

    validateParameters(params) {
        const errors = [];
        
        if (params.maxValue <= params.minValue) {
            errors.push("La valeur maximale doit être supérieure à la valeur minimale");
        }
        
        if (params.mainStep <= 0) {
            errors.push("Le pas principal doit être positif");
        }
        
        if (params.subStep <= 0) {
            errors.push("Le pas secondaire doit être positif");
        }
        
        if (params.subStep >= params.mainStep) {
            errors.push("Le pas secondaire doit être inférieur au pas principal");
        }
        
        return errors;
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawAxis(params) {
        const { minValue, maxValue, axisLength, showArrow, axisColor, latexMatch } = params;
        
        const totalRange = maxValue - minValue;
        let actualLength;
        
        if (latexMatch) {
            // Correspondance exacte LaTeX : 1 unité = 1 cm = 37.8 pixels
            const pixelsPerCm = 37.8;
            actualLength = totalRange * pixelsPerCm;
        } else {
            // Mode libre : utiliser la longueur spécifiée
            actualLength = Math.min(axisLength, 1000);
        }
        
        // Position de l'axe (centré verticalement)
        const axisY = this.canvas.height / 2;
        const startX = 80; // Espace pour les étiquettes négatives
        const endX = startX + actualLength;
        
        // Couleur de l'axe
        this.ctx.strokeStyle = axisColor;
        this.ctx.fillStyle = axisColor;
        this.ctx.lineWidth = 2;

        // Dessiner l'axe principal
        this.ctx.beginPath();
        this.ctx.moveTo(startX, axisY);
        this.ctx.lineTo(endX, axisY);
        this.ctx.stroke();

        // Dessiner la flèche
        if (showArrow) {
            this.ctx.beginPath();
            this.ctx.moveTo(endX, axisY);
            this.ctx.lineTo(endX - 10, axisY - 5);
            this.ctx.moveTo(endX, axisY);
            this.ctx.lineTo(endX - 10, axisY + 5);
            this.ctx.stroke();
        }

        return { startX, endX, axisY };
    }

    drawGraduations(params, axisInfo) {
        const { minValue, maxValue, mainStep, subStep, showLabels, axisColor } = params;
        const { startX, endX, axisY } = axisInfo;
        
        const totalRange = maxValue - minValue;
        const pixelsPerUnit = (endX - startX) / totalRange;
        
        console.log(`Canvas Info: Range=${totalRange}, PixelsPerUnit=${pixelsPerUnit.toFixed(2)}, TotalLength=${endX-startX}px`);
        
        this.ctx.strokeStyle = axisColor;
        this.ctx.fillStyle = axisColor;
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'top';

        // Graduations secondaires
        this.ctx.lineWidth = 1;
        const { showArrow } = params;
        
        for (let value = minValue; value <= maxValue; value += subStep) {
            // Éviter les graduations qui coincident avec les principales
            if (Math.abs(value % mainStep) > 0.001) {
                const x = startX + (value - minValue) * pixelsPerUnit;
                
                // Si flèche activée, ne pas dessiner les graduations secondaires très proches de la fin
                const distanceFromEnd = maxValue - value;
                const skipNearArrow = showArrow && distanceFromEnd < (subStep * 0.5);
                
                if (!skipNearArrow) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x, axisY - 5);
                    this.ctx.lineTo(x, axisY + 5);
                    this.ctx.stroke();
                }
            }
        }

        // Graduations principales
        this.ctx.lineWidth = 2;
        for (let value = minValue; value <= maxValue; value += mainStep) {
            const x = startX + (value - minValue) * pixelsPerUnit;
            
            // Si flèche activée, ne pas dessiner la dernière graduation (elle sera remplacée par la flèche)
            const isLastGraduation = (value === maxValue);
            const { showArrow } = params;
            
            if (!(showArrow && isLastGraduation)) {
                // Graduation
                this.ctx.beginPath();
                this.ctx.moveTo(x, axisY - 10);
                this.ctx.lineTo(x, axisY + 10);
                this.ctx.stroke();
            }
            
            // Étiquette (toujours affichée, même avec flèche)
            if (showLabels) {
                const label = this.formatNumber(value);
                this.ctx.fillText(label, x, axisY + 15);
            }
        }
    }

    formatNumber(num) {
        // Éviter les problèmes de précision flottante
        const rounded = Math.round(num * 1000) / 1000;
        
        if (Number.isInteger(rounded)) {
            return rounded.toString();
        } else {
            return rounded.toString();
        }
    }

    updateInfo(params) {
        const { minValue, maxValue, mainStep, subStep } = params;
        const totalRange = maxValue - minValue;
        const mainGraduations = Math.floor(totalRange / mainStep) + 1;
        const totalGraduations = Math.floor(totalRange / subStep) + 1;
        
        // Calculer les dimensions LaTeX équivalentes
        const latexCmLength = totalRange * 1; // 1cm par unité en LaTeX
        const canvasPixelLength = totalRange * 37.8; // Équivalent en pixels
        
        const infoDiv = document.getElementById('axisInfo');
        infoDiv.innerHTML = `
            <p><strong>Plage :</strong> ${minValue} à ${maxValue}</p>
            <p><strong>Étendue :</strong> ${totalRange} unités</p>
            <p><strong>Longueur LaTeX :</strong> ${latexCmLength} cm</p>
            <p><strong>Longueur Canvas :</strong> ${Math.round(canvasPixelLength)} px</p>
            <p><strong>Graduations principales :</strong> ${mainGraduations}</p>
            <p><strong>Graduations totales :</strong> ${totalGraduations}</p>
            <p><strong>Pas principal :</strong> ${mainStep}</p>
            <p><strong>Pas secondaire :</strong> ${subStep}</p>
            <div style="margin-top: 10px; padding: 10px; background: #f0f8ff; border-radius: 5px; font-size: 12px;">
                📐 <strong>Correspondance :</strong> 1 unité = 1 cm LaTeX = ${37.8} px Canvas
            </div>
        `;
    }

    showError(message) {
        const infoDiv = document.getElementById('axisInfo');
        infoDiv.innerHTML = `<p style="color: red;"><strong>Erreur :</strong> ${message}</p>`;
    }

    generateAxis() {
        const params = this.getParameters();
        const errors = this.validateParameters(params);
        
        if (errors.length > 0) {
            this.showError(errors.join('<br>'));
            return;
        }

        // Calculer la taille optimale du canvas
        const totalRange = params.maxValue - params.minValue;
        let canvasWidth;
        
        if (params.latexMatch) {
            // Mode correspondance LaTeX
            const pixelsPerCm = 37.8;
            canvasWidth = (totalRange * pixelsPerCm) + 160; // +160px pour les marges
        } else {
            // Mode libre
            canvasWidth = params.axisLength + 160;
        }
        
        this.canvas.width = Math.max(canvasWidth, 300); // Minimum 300px
        this.canvas.height = 200;
        
        this.clearCanvas();
        
        try {
            // Générer l'aperçu Canvas
            const axisInfo = this.drawAxis(params);
            this.drawGraduations(params, axisInfo);
            this.updateInfo(params);
            
            // Générer le code LaTeX
            this.currentLatexCode = this.generateLatexCode(params);
            document.getElementById('latexCode').textContent = this.currentLatexCode;
            
            // Activer les boutons
            document.getElementById('downloadBtn').disabled = false;
            document.getElementById('downloadLatexBtn').disabled = false;
            document.getElementById('compilePdfBtn').disabled = false;
            
        } catch (error) {
            this.showError('Erreur lors de la génération : ' + error.message);
        }
    }

    generateLatexCode(params) {
        const { minValue, maxValue, mainStep, subStep, showLabels, showArrow } = params;
        
        // Calculer la plage et ajuster si nécessaire pour la flèche
        const range = maxValue - minValue;
        const maxGraduation = showArrow ? range - mainStep : range;
        
        const latexCode = `\\documentclass[10pt]{article}
\\usepackage{tikz}
\\usepackage[margin=1cm]{geometry}

\\begin{document}

\\begin{center}
\\begin{tikzpicture}[x=1cm, y=1cm]

  % Axe horizontal${showArrow ? ' avec flèche' : ''}
  \\draw[${showArrow ? '->' : ''}, thick] (0,0) -- (${range},0);

  % Graduations principales${showLabels ? ' avec étiquettes' : ''}${showArrow ? ' (la dernière est remplacée par la flèche)' : ''}
  \\foreach \\x in {0,${mainStep},...,${showArrow ? maxGraduation : range}} {
    \\draw[thick] (\\x,0.1) -- (\\x,-0.1);${showLabels ? `
    \\node[below=6pt] at (\\x,0) {\\pgfmathparse{${minValue}+\\x}\\pgfmathprintnumber{\\pgfmathresult}};` : ''}
  }

${showLabels && showArrow ? `  % Étiquette pour la valeur finale (même sans graduation à cause de la flèche)
  \\node[below=6pt] at (${range},0) {${maxValue}};
` : ''}
  % Graduations secondaires
  \\foreach \\x in {${subStep},${subStep * 2},...,${range - subStep}} {
    \\pgfmathparse{mod(\\x,${mainStep})}
    \\ifnum\\pgfmathresult=0\\relax
    \\else
      % Éviter les graduations trop proches de la flèche
      \\pgfmathparse{${range}-\\x}
      \\ifdim\\pgfmathresult pt>${showArrow ? mainStep / 2 : 0}pt\\relax
        \\draw[thin] (\\x,0.05) -- (\\x,-0.05);
      \\fi
    \\fi
  }

\\end{tikzpicture}
\\end{center}

\\end{document}`;
        
        return latexCode;
    }

    switchTab(tabName) {
        // Désactiver tous les onglets
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        // Activer l'onglet sélectionné
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }

    copyLatexCode() {
        navigator.clipboard.writeText(this.currentLatexCode).then(() => {
            const btn = document.getElementById('copyLatexBtn');
            const originalText = btn.textContent;
            btn.textContent = '✅ Copié !';
            setTimeout(() => {
                btn.textContent = originalText;
            }, 2000);
        });
    }

    downloadLatex() {
        const blob = new Blob([this.currentLatexCode], { type: 'text/plain' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `axe_gradue_${Date.now()}.tex`;
        link.click();
    }

    async compileLatex() {
        const compilePdfBtn = document.getElementById('compilePdfBtn');
        compilePdfBtn.textContent = '⏳ Compilation...';
        compilePdfBtn.disabled = true;
        
        try {
            // Méthode 1: Essayer avec LaTeX Online (service externe)
            await this.compileWithLatexOnline();
            
        } catch (onlineError) {
            console.log('LaTeX Online failed, trying LaTeX.js:', onlineError);
            
            try {
                // Méthode 2: Fallback avec LaTeX.js (limité mais fonctionne hors ligne)
                await this.compileWithLatexJs();
                
            } catch (jsError) {
                console.error('Both compilation methods failed:', jsError);
                this.showCompilationError(jsError);
            }
        }
    }

    async compileWithLatexOnline() {
        // Essayer plusieurs services de compilation LaTeX
        const services = [
            {
                name: 'LaTeX.Online',
                url: 'https://latex.ytotech.com/builds/sync',
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    compiler: 'pdflatex',
                    resources: [{ file: 'main.tex', content: this.currentLatexCode }]
                })
            },
            {
                name: 'LatexOnline.cc',
                url: 'https://latexonline.cc/compile',
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code: this.currentLatexCode,
                    format: 'pdf'
                })
            }
        ];

        for (let service of services) {
            try {
                console.log(`Tentative avec ${service.name}...`);
                const response = await fetch(service.url, {
                    method: service.method,
                    headers: service.headers,
                    body: service.body
                });

                if (response.ok) {
                    const pdfBlob = await response.blob();
                    this.showPdfResult(pdfBlob, service.name);
                    return;
                }
            } catch (error) {
                console.log(`${service.name} failed:`, error);
            }
        }
        
        // Si tous les services échouent
        throw new Error('Tous les services de compilation en ligne sont indisponibles');
    }

    showPdfResult(pdfBlob, serviceName) {
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const compiledContainer = document.getElementById('compiledLatex');
        compiledContainer.innerHTML = `
            <div style="text-align: center;">
                <h3>✅ Compilation réussie avec ${serviceName} !</h3>
                <div style="border: 2px solid #48bb78; border-radius: 10px; padding: 20px; margin: 20px 0; background: #f0fff4;">
                    <iframe src="${pdfUrl}" width="100%" height="400px" style="border: 1px solid #ddd; border-radius: 8px;"></iframe>
                </div>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="window.open('${pdfUrl}')" class="btn btn-primary">📄 Ouvrir PDF</button>
                    <button onclick="window.axisGenerator.downloadPdf('${pdfUrl}')" class="btn btn-secondary">💾 Télécharger</button>
                </div>
            </div>
        `;
        
        this.switchTab('compiled');
        
        const compilePdfBtn = document.getElementById('compilePdfBtn');
        compilePdfBtn.textContent = '✅ Compilé !';
        setTimeout(() => {
            compilePdfBtn.textContent = '🚀 Compiler PDF';
            compilePdfBtn.disabled = false;
        }, 3000);
    }

    async compileWithLatexJs() {
        // Simplifier le code LaTeX pour LaTeX.js (retire TikZ qui n'est pas supporté)
        const simplifiedLatex = `\\documentclass{article}
\\begin{document}
\\begin{center}
\\textbf{Axe Gradué Généré}

\\vspace{1cm}

\\textit{Note: Ceci est une version simplifiée.}
\\textit{Le code LaTeX complet avec TikZ est disponible dans l'onglet "Code LaTeX".}

\\vspace{1cm}

Pour voir le rendu graphique complet, utilisez:
\\begin{itemize}
\\item L'onglet "Aperçu Canvas"
\\item Ou compilez le code LaTeX dans un éditeur LaTeX complet
\\end{itemize}
\\end{center}
\\end{document}`;

        const generator = new latexjs.HtmlGenerator({ 
            hyphenate: false,
            documentClass: 'article'
        });
        
        const doc = latexjs.parse(simplifiedLatex, { generator: generator });
        const compiledOutput = doc.domFragment();
        
        const compiledContainer = document.getElementById('compiledLatex');
        compiledContainer.innerHTML = '';
        compiledContainer.appendChild(compiledOutput);
        
        // Ajouter une note explicative
        const note = document.createElement('div');
        note.innerHTML = `
            <div style="margin-top: 20px; padding: 15px; background: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">
                <strong>⚠️ Compilation LaTeX.js (limitée)</strong><br>
                TikZ n'est pas supporté par LaTeX.js. Pour le rendu complet :
                <ul>
                    <li>Utilisez l'onglet "Aperçu Canvas"</li>
                    <li>Ou téléchargez le code LaTeX et compilez-le dans Overleaf/TeXstudio</li>
                </ul>
            </div>
        `;
        compiledContainer.appendChild(note);
        
        this.switchTab('compiled');
        
        const compilePdfBtn = document.getElementById('compilePdfBtn');
        compilePdfBtn.textContent = '⚠️ Limité';
        setTimeout(() => {
            compilePdfBtn.textContent = 'Compiler PDF';
            compilePdfBtn.disabled = false;
        }, 3000);
    }

    showCompilationError(error) {
        const compiledContainer = document.getElementById('compiledLatex');
        compiledContainer.innerHTML = `
            <div style="padding: 20px; text-align: center;">
                <div style="background: #fff3cd; border: 2px solid #ffc107; border-radius: 10px; padding: 20px; margin: 20px 0;">
                    <h3>⚠️ Compilation en ligne indisponible</h3>
                    <p style="color: #856404;"><strong>Les services de compilation LaTeX sont temporairement inaccessibles</strong></p>
                </div>
                
                <div style="background: #d1ecf1; border: 2px solid #17a2b8; border-radius: 10px; padding: 20px; margin: 20px 0; text-align: left;">
                    <h4 style="color: #0c5460;">🎯 Solutions recommandées :</h4>
                    
                    <div style="margin: 15px 0; padding: 15px; background: white; border-radius: 8px;">
                        <h5>1. 🖼️ Aperçu Canvas (Recommandé)</h5>
                        <p>Cliquez sur l'onglet <strong>"Aperçu Canvas"</strong> pour voir votre axe immédiatement !</p>
                        <button onclick="window.axisGenerator.switchTab('canvas')" class="btn btn-primary" style="margin-top: 10px;">👀 Voir l'aperçu Canvas</button>
                    </div>
                    
                    <div style="margin: 15px 0; padding: 15px; background: white; border-radius: 8px;">
                        <h5>2. 📝 Utiliser Overleaf (Gratuit)</h5>
                        <p>Copiez le code LaTeX et compilez-le sur Overleaf :</p>
                        <ol>
                            <li>Allez dans l'onglet <strong>"Code LaTeX"</strong></li>
                            <li>Cliquez sur <strong>"📋 Copier le code"</strong></li>
                            <li>Ouvrez <a href="https://overleaf.com/project" target="_blank" style="color: #007bff;">overleaf.com</a></li>
                            <li>Créez un nouveau projet et collez le code</li>
                        </ol>
                        <button onclick="window.axisGenerator.switchTab('latex')" class="btn btn-secondary" style="margin-top: 10px;">📋 Copier le LaTeX</button>
                        <button onclick="window.open('https://overleaf.com/project', '_blank')" class="btn btn-success" style="margin-top: 10px; margin-left: 10px;">🚀 Ouvrir Overleaf</button>
                    </div>
                </div>
                
                <p style="color: #6c757d; font-size: 14px; margin-top: 20px;">
                    💡 <em>L'aperçu Canvas offre la même qualité visuelle et se charge instantanément !</em>
                </p>
            </div>
        `;
        
        const compilePdfBtn = document.getElementById('compilePdfBtn');
        compilePdfBtn.textContent = '🔄 Réessayer';
        compilePdfBtn.disabled = false;
    }

    downloadPdf(url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = `axe_gradue_${Date.now()}.pdf`;
        link.click();
    }

    downloadImage() {
        const link = document.createElement('a');
        link.download = `axe_gradue_${Date.now()}.png`;
        link.href = this.canvas.toDataURL();
        link.click();
    }
}

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    const generator = new AxisGenerator('axisCanvas');
    
    // Rendre le générateur accessible globalement pour les boutons
    window.axisGenerator = generator;
    
    // Génération automatique au chargement
    generator.generateAxis();
    
    // Ajout d'exemples prédéfinis
    const examples = {
        'exemple1': { minValue: 0, maxValue: 10, mainStep: 1, subStep: 0.5 },
        'exemple2': { minValue: -5, maxValue: 5, mainStep: 1, subStep: 0.25 },
        'exemple3': { minValue: 0, maxValue: 100, mainStep: 10, subStep: 5 },
        'exemple4': { minValue: -10, maxValue: 20, mainStep: 5, subStep: 1 }
    };
    
    // Ajouter des boutons d'exemples
    const controlsPanel = document.querySelector('.controls-panel');
    const examplesDiv = document.createElement('div');
    examplesDiv.className = 'examples-section';
    examplesDiv.innerHTML = '<h3>Exemples rapides</h3>';
    
    Object.keys(examples).forEach((key, index) => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-example';
        btn.textContent = `Exemple ${index + 1}`;
        btn.onclick = () => {
            const example = examples[key];
            document.getElementById('minValue').value = example.minValue;
            document.getElementById('maxValue').value = example.maxValue;
            document.getElementById('mainStep').value = example.mainStep;
            document.getElementById('subStep').value = example.subStep;
            generator.generateAxis();
        };
        examplesDiv.appendChild(btn);
    });
    
    controlsPanel.appendChild(examplesDiv);
});