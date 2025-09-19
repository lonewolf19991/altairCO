GAMEANIMATIONPOWER.customBackgroundArray = [["CO_PEARL", "waves", "waves", "waves"]]

GAMEANIMATIONPOWER.getCustomBackground = function (coid) {
	var array = GAMEANIMATIONPOWER.customBackgroundArray;
	ret = ["power_background", "superpower_background", "tagpower_background"];
	for (var i = 0; i < array.length; i++) {
		if (coid === array[i][0]) {
			ret = [array[i][1], array[i][2], array[i][3]];
			break;
		}
	}
	return ret;
}


GAMEANIMATIONPOWER.loadAnimation = function (animation, color, powerMode, co, map) {
	// load main background
	var coid = co.getCoID();

	var setColor = color;

	if (coid === "CO_PEARL") {
		setColor = "#0A3CCF";
	}
	var bgs = GAMEANIMATIONPOWER.getCustomBackground(coid);

	if (powerMode === GameEnums.PowerMode_Tagpower) {
		animation.createRotatingBackground(bgs[2], setColor);
	}

	else if (powerMode === GameEnums.PowerMode_Superpower) {
		animation.createRotatingBackground(bgs[1], setColor);
	}
	else {
		animation.createRotatingBackground(bgs[0], setColor);
	}
	// load co activating the power
	var frameTime = animation.getFrameTime();
	var coMovingDuration = 30;
	var offsetXMult = 1;
	GAMEANIMATIONPOWER.loadMovingCo(animation, co, offsetXMult, coMovingDuration, frameTime, false);

	var text = "";
	if (powerMode === GameEnums.PowerMode_Tagpower) {
		// load tag power related information if needed
		var currentPlayer = map.getCurrentPlayer();
		var co2 = currentPlayer.getCO(1);
		animation.createPowerDescription(co, powerMode, true);
		animation.createPowerDescription(co2, powerMode, false);
		text = TAGPOWER.getTagname(co, co2);
		var synergy = 100 + TAGPOWER.getTagpower(co, co2);
		text += " " + qsTr("Synergy:") + " " + synergy.toString() + " %";

		offsetXMult = 2;
		GAMEANIMATIONPOWER.loadMovingCo(animation, co2, offsetXMult, coMovingDuration, frameTime, true);
	}
	else if (powerMode === GameEnums.PowerMode_Superpower) {
		text = co.getSuperPowerName();
		animation.createPowerDescription(co, powerMode, false);
	}
	else {
		text = co.getPowerName();
		animation.createPowerDescription(co, powerMode, false);
	}

	// Short names throw the animation's timing off, so I added this bit as a temporary fix.
	var textLength = text.length;
	if (textLength < 15) {
		var extraSpaces = 15 - textLength;
		for (var i = 0; i < extraSpaces; i++) {
			text = text + " ";
		}
	}

	var timeMs = text.length * frameTime * 4;
	if (timeMs < frameTime * coMovingDuration) {
		timeMs = frameTime * coMovingDuration;
	}
	GAMEANIMATIONPOWER.loadMovingText(animation, frameTime, text, timeMs)
	animation.setDuration(timeMs);
	animation.addSound("power_activation.wav");
};

GAMEANIMATIONPOWER.randomDirections = function () {
	var width = settings.getWidth();
	var height = settings.getHeight();
	return [Qt.point(-100, -100), Qt.point(-100, height),
	Qt.point(width, -100), Qt.point(width, height)]
}


GAMEANIMATIONPOWER.thisFunctionReallyIsntNecessary = function (frameTime) {
	// Sorry for the rant...
	// I get it, "frameTime" is the variable that corresponds to the "Animation Speed" setting, but no matter what I do, the "letter burst" animation always desyncs when you change the animation speed.
	// Whatever value I input, either it works perfectly for the default animation speed of 1, or it works for a faster setting, but NEVER both. Right now it looks the best at animation speeds around 20-25 in my opinion.
	// There HAS to be a SIMPLE formula to make it sync for ALL 100 possible animation speeds.
	// I know, the main problem is almost certainly my poor understanding of how the timing variables really work, and how they all add up together. I have no idea how to calculate and write the perfect formula.
	// And that's why I need help. If anyone can fix this mess, please do...
	// I haven't even started working on other aspects of the animation like the "SUPER POWER" banner, because adding that to the start would probably make all the timing-related calculations even messier than it already is.

	var frames = 101 - frameTime;
	var ret = 1 + frames * 0.013;
	return ret;

	// This is an unclean and honestly stupid "solution" to the problem: making a whole function just to return appropriate "offset" values...
	// And it STILL looks bad with HIGHER animation settings like 40 or above.
}
GAMEANIMATIONPOWER.loadMovingText = function (animation, frameTime, text, timeMs) {
	var screenHeight = settings.getHeight() - Math.floor(settings.getHeight() * 0.15);
	var screenWidth = settings.getWidth();

	var fontHeight = 72;
	var font = "powerFont72";
	var totalWidth = animation.getFontWidth(font, text)
	if (totalWidth > screenWidth - 20) {
		screenHeight = settings.getHeight();
		font = "powerFont48";
		totalWidth = animation.getFontWidth(font, text)
		fontHeight = 48;
	}

	if (text.length > 15 && totalWidth < screenWidth - 20) {

		font = "powerFontShort";


	}

	var length = text.length;
	var burstDelay = timeMs * 0.9;
	var endX = 50;
	var endY = screenHeight / 2 - fontHeight / 2;
	var randomDirections = GAMEANIMATIONPOWER.randomDirections(); //There's probably a better way to do this too...
	for (var i = 0; i < length; ++i) {
		//var startX = -40;
		var startX = -40;
		var startY = -40;
		if (globals.isEven(i)) {
			startX = endX;
			if (i % 4 === 0) {
				startY = screenHeight;
			}
		}
		else {
			startY = endY;
			if (i % 4 === 3) {
				startX = screenWidth;
			}
		}
		var delay = (timeMs * 0.15) + (frameTime * 2 * i + 1);
		var duration = frameTime * 2;
		var subtext = text[i];
		var offset = GAMEANIMATIONPOWER.thisFunctionReallyIsntNecessary(frameTime);
		animation.createMovingText(font, subtext, delay, Qt.point(startX, startY), Qt.point(endX, endY), duration, GameEnums.QEasingCurve_Linear);
		animation.addTweenWaitToLastQueue(burstDelay - delay * offset - duration, GameEnums.QEasingCurve_Linear);
		animation.addTweenPositionToLastQueue(randomDirections[globals.randInt(0, 3)], 400, GameEnums.QEasingCurve_OutQuad);

		var currentPlayer = map.getCurrentPlayer();
		var co = currentPlayer.getCO(0);
		var coid = co.getCoID();



		if (i === 0 && coid === "CO_PEARL" && co.getPowerMode() === GameEnums.PowerMode_Power) {
			animation.addSound("logistics.wav", 1, delay * offset + duration);

		}

		if (i === 0 && coid === "CO_PEARL" && (co.getPowerMode() === GameEnums.PowerMode_Superpower || co.getPowerMode() === GameEnums.PowerMode_Tagpower) ) {
			animation.addSound("fury.wav", 1, delay * offset + duration);

		}




		if (subtext !== " " && coid !== "CO_PEARL") {
			animation.addSound("co_power_letter.wav", 1, delay * offset + duration);

		}
		if (i === 0) {

			animation.addSound("superpower_burst.wav", 1, burstDelay);
		}
		var letterWidth = animation.getFontWidth(font, subtext);
		if (letterWidth <= 0) {
			letterWidth = (endX - 10) / (i + 1);
		}
		endX += letterWidth;
	}
};

GAMEANIMATIONPOWER.loadMovingCo = function (animation, co, offsetXMult, coMovingDuration, frameTime, startAtBottom) {
	var coid = co.getCoID();
	var sprite = coid.toLowerCase() + "+nrm";
	var scale = 1.0;
	var size = animation.getCoSpriteSize(sprite);
	if (settings.getSmallScreenDevice()) {
		scale = (settings.getHeight() - 60) / size.y;
	}
	else {
		scale = (settings.getHeight() - 300) / size.y;
	}
	var startPos = Qt.point(settings.getWidth() - size.x * scale * offsetXMult - 20 * offsetXMult, settings.getHeight());
	if (startAtBottom === false) {
		startPos = Qt.point(settings.getWidth() - size.x * scale * offsetXMult - 20 * offsetXMult, - size.y * scale);
	}

	animation.addMovingCoSprite(sprite, scale, startPos, Qt.point(startPos.x, settings.getHeight() / 2 - size.y * scale / 2), frameTime * coMovingDuration, 0, GameEnums.QEasingCurve_OutQuad);
}