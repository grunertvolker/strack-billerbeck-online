# Strack–Billerbeck – Digitale Werkstattfassung

Online-Edition der Gesamtausgabe 088, 30.12.2026, von Volker Grunert. Die historischen Druckseiten, die Navigation, die Redaktion und die Verweislogik bleiben erhalten. Die Erläuterungen zum Editionsstand befinden sich in der Oberfläche.

## Nutzung
Die Anwendung über HTTPS oder einen lokalen HTTP-Server öffnen. Eine direkte `file://`-Öffnung der modularen Edition ist nicht vorgesehen; dafür bleibt die originale monolithische HTML-Ausgabe geeignet. Bei erstmals aufgerufenen Bänden und der Volltextsuche werden die jeweiligen komprimierten Daten geladen. Über „Offline speichern“ kann der gesamte in der Anwendung nutzbare Kommentarbestand lokal gespeichert werden. Extern verlinkte Quellen und nicht eingebettete Luther-1912-Bibeltexte benötigen weiterhin Internetzugriff. Die App kann in geeigneten Browsern installiert werden.

## Daten und Herkunft
Quelldatei: `Strack_Billerbeck_Gesamtausgabe_088_BdIII_14.html`. SHA-256: `c92b312b631a9e0c06e7f541b8f9c10949e4e297b07e2bf3248e340fee85c62f`. Der vollständige Originaldatenbestand ist auf die gzip-komprimierten JSON-Dateien verteilt. Der Kern enthält das Navigationsregister, die Banddateien enthalten die Kommentartexte, die Querverweisdateien enthalten die zugehörigen Text- und Scandaten, der Suchindex ist separat und die Redaktionsdaten enthalten die im bestehenden UI nicht direkt aufgerufenen Felder. Die Wiederzusammensetzung wurde auf semantische Gleichheit mit dem Original geprüft.

Die Werkstattfassung ist keine abgeschlossene kritische Textedition. Für Belege die Originalband- und Seitenzahl angeben; markierte Lesungen bedürfen der Nachprüfung.

## Bereitstellung
Static Hosting (GitHub Pages aus dem Repository-Hauptverzeichnis oder Hochschulserver) mit HTTPS. Keine Serverdatenbank, kein Build-System, keine externe API für den Kommentarbestand.
