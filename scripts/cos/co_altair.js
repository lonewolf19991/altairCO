var Constructor = function () {
    this.init = function (co, map) {
        co.setPowerStars(3);
        co.setSuperpowerStars(5);
    };


    this.startOfTurn = function (co, map) {
        var player = co.getOwner();
        var playerCounter = map.getPlayerCount();
        for (var i2 = 0; i2 < playerCounter; i2++) {
            var enemyPlayer = map.getPlayer(i2);
            if ((enemyPlayer !== player) &&
                (player.checkAlliance(enemyPlayer) === GameEnums.Alliance_Enemy)) {

                var variables = co.getVariables();
                var towerNumber = variables.createVariable("TowerNumber");
                var enemyTowers = enemyPlayer.getBuildingCount("TOWER");

                towerNumber.writeDataInt32(enemyTowers);


                GameConsole.print("Number of enemy owned towers: " + enemyTowers, 1);

                GameConsole.print("Enemy towers x 10: " + enemyTowers * 10, 1);




            }
        }

    };


    this.activatePower = function (co, map) {
        var dialogAnimation = co.createPowerSentence();
        var powerNameAnimation = co.createPowerScreen(GameEnums.PowerMode_Power);
        dialogAnimation.queueAnimation(powerNameAnimation);


        CO_ALTAIR.altairDebuff(co, powerNameAnimation, map);


    };


    this.altairDebuff = function (co, animation2, map) {
        var player = co.getOwner();
        var counter = 0;
        var playerCounter = map.getPlayerCount();
        var animation = null;
        var animations = [];
        for (var i2 = 0; i2 < playerCounter; i2++) {
            var enemyPlayer = map.getPlayer(i2);
            if ((enemyPlayer !== player) &&
                (player.checkAlliance(enemyPlayer) === GameEnums.Alliance_Enemy)) {

                var units = enemyPlayer.getUnits();
                units.randomize();
                for (i = 0; i < units.size(); i++) {
                    var unit = units.at(i);

                    animation = GameAnimationFactory.createAnimation(map, unit.getX(), unit.getY());
                    var delay = globals.randInt(135, 265);
                    if (animations.length < 5) {
                        delay *= i;
                    }
                    animation.setSound("electro.wav", 1, delay);
                    if (animations.length < 5) {
                        animation.addSprite("disintegrate_animation", -map.getImageSize() * 1.27, -map.getImageSize() * 1.27, 0, 2, delay);
                        if (animation2 !== null) {
                            animation2.queueAnimation(animation);
                        }
                        animations.push(animation);
                    }
                    else {
                        animation.addSprite("disintegrate_animation", -map.getImageSize() * 1.27, -map.getImageSize() * 1.27, 0, 2, delay);
                        animations[counter].queueAnimation(animation);
                        animations[counter] = animation;
                        counter++;
                        if (counter >= animations.length) {
                            counter = 0;
                        }
                    }
                    animation.writeDataInt32(unit.getX());
                    animation.writeDataInt32(unit.getY());

                    animation.setEndOfAnimationCall("CO_ALTAIR", "postAnimationDamage");
                }
            }
        }
    };

    this.postAnimationDamage = function (postAnimation, map) {
        postAnimation.seekBuffer();
        var x = postAnimation.readDataInt32();
        var y = postAnimation.readDataInt32();


        if (map.onMap(x, y)) {
            var unit = map.getTerrain(x, y).getUnit();
            if (unit !== null) {
                unit.setFuel(unit.getFuel() / 2);

                unit.setAmmo1(Math.floor(unit.getAmmo1() / 2));

            }

        }
    };

    this.activateSuperpower = function (co, powerMode, map) {
        var dialogAnimation = co.createPowerSentence();
        var powerNameAnimation = co.createPowerScreen(powerMode);
        powerNameAnimation.queueAnimationBefore(dialogAnimation);

        var animation = GameAnimationFactory.createAnimation(map, (32 * map.getMapWidth()) / 2, (32 * map.getMapHeight()) / 2, map.getFrameTime(), false);//, 0, 1.0, 0, 2);
		animation.addSprite("black_hole_animation", -map.getImageSize() * 2, -map.getImageSize() * 2, 0, 1.5, 0, 1);
		animation.addTweenScale(15, 5000);	
		animation.addTweenColor(0, "#80FFFFFF", "#FFFFFFFF", 2500, true);
		animation.setSound("meteorFall.wav", 1, 10);
        powerNameAnimation.queueAnimation(animation);


        CO_ALTAIR.AltairStun(co, 3, powerNameAnimation, map);
    };


    this.AltairStun = function (co, range, powerNameAnimation, map) {
        var meteorTarget = co.getOwner().getRockettarget(range, 2);

        var animation2 = GameAnimationFactory.createAnimation(map, 0, 0);
        animation2.addSprite2("white_pixel", 0, 0, 3200, map.getMapWidth(), map.getMapHeight());
        animation2.addTweenColor(0, "#00FFFFFF", "#FFFFFFFF", 3000, true);
        //animation2.addSound("meteorFall.wav");
        powerNameAnimation.queueAnimation(animation2);

        animation2.setStartOfAnimationCall("CO_ALTAIR", "preAnimationLaserray");
        animation2.setEndOfAnimationCall("CO_ALTAIR", "postAnimationLaserray");
        CO_ALTAIR.postAnimationStunTarget = meteorTarget;
        CO_ALTAIR.postAnimationStunRange = range;
    };

    this.preAnimationLaserray = function (animation, map) {
        map.centerMap(CO_ALTAIR.postAnimationStunTarget.x, CO_ALTAIR.postAnimationStunTarget.y);
    };
    this.postAnimationStunTarget = null;
    this.postAnimationStunDamage = 0;
    this.postAnimationStunRange = 0;
    this.postAnimationLaserray = function (animation, map) {
        var stunTarget = CO_ALTAIR.postAnimationStunTarget;
        var damage = CO_ALTAIR.postAnimationStunDamage;
        var range = CO_ALTAIR.postAnimationStunRange;
        var fields = globals.getCircle(0, range);
        // check all target fields
        var size = fields.size();
        for (var i = 0; i < size; i++) {
            var x = fields.at(i).x + stunTarget.x;
            var y = fields.at(i).y + stunTarget.y;
            // check with which weapon we can attack and if we could deal damage with this weapon
            if (map.onMap(x, y)) {
                var unit = map.getTerrain(x, y).getUnit();
                if (unit !== null) {
                    unit.setHasMoved(true);

                }
            }
        }
        CO_ALTAIR.postAnimationStunTarget = null;
        CO_ALTAIR.postAnimationStunDamage = 0;
        CO_ALTAIR.postAnimationStunRange = 0;
    };




    this.loadCOMusic = function (co, map) {
        // put the co music in here.
        switch (co.getPowerMode()) {
            case GameEnums.PowerMode_Power:
                audio.addMusic("resources/music/cos/power.ogg", 992, 45321);
                break;
            case GameEnums.PowerMode_Superpower:
                audio.addMusic("resources/music/cos/superpower.ogg", 1505, 49515);
                break;
            case GameEnums.PowerMode_Tagpower:
                audio.addMusic("resources/music/cos/tagpower.ogg", 14611, 65538);
                break;
            default:
                audio.addMusic("mods/altair_co/music/cos/Scientific.ogg", 0, 0);
                break;
        }
    };

    this.getCOUnitRange = function (co, map) {
        return 3;
    };
    this.getCOArmy = function () {
        return "OS";
    };
    // CO - Intel
    this.getBio = function (co) {
        return qsTr("A calm and brilliant Astrophysics researcher, who was forced to join the Orange Star army after Lash destroyed her lab. She values intellect over might.");
    };
    this.getHits = function (co) {
        return qsTr("Astrophysics");
    };
    this.getMiss = function (co) {
        return qsTr("Astrology");
    };
    this.getCODescription = function (co) {
        return qsTr("Units that move 2 spaces or less have +10% increase in firepower(applies to indirects). Units in urban terrain have 2 extra terrain stars.");
    };
    this.getPowerDescription = function (co) {
        return qsTr("Enemy deployment costs are doubled for a turn, -50% fuel and ammo. Enemy COM towers are -20%/-20% against their original bonuses.");
    };
    this.getPowerName = function (co) {
        return qsTr("Electromagnetic Pulse");
    };
    this.getSuperPowerDescription = function (co) {
        return qsTr("In a radius of 3, enemy units get immobilized. Enemy misfortune +50%.");
    };
    this.getSuperPowerName = function (co) {
        return qsTr("Singularity Collapse");
    };
    this.getPowerSentences = function (co) {
        return [qsTr("I will show you the power of Physics!"), qsTr("My calculations predict, this will be a crushing victory!"),
        qsTr("I am a Physicist, with nothing left to lose!"), qsTr("It's time to put my theory to the test!"), qsTr("I am four parsecs ahead of you")];
    };
    this.getVictorySentences = function (co) {
        return [qsTr("Woohoo we won, just as I predicted!"), qsTr("I have seen gamma ray bursts last longer than this fight")];
    };
    this.getDefeatSentences = function (co) {
        return [qsTr("We lost... I am sorry, I am really sorry"), qsTr("It seems I, miscalculated a bit")];
    };
    this.getName = function () {
        return qsTr("Syzygy Altair");
    };
}

Constructor.prototype = CO;
var CO_ALTAIR = new Constructor();


CO_ALTAIR.getEnemyBonusMisfortune = function (co, unit, posX, posY, map) {

    if (CO.isActive(co)) {
        switch (co.getPowerMode()) {

            case GameEnums.PowerMode_Tagpower:
            case GameEnums.PowerMode_Superpower:

                return 50;
                break;
        }
    }
    return 0;
};




CO_ALTAIR.getEnemyCostModifier = function (co, id, baseCost, posX, posY, map) {

    if (CO.isActive(co)) {
        switch (co.getPowerMode()) {

            case GameEnums.PowerMode_Power:

                return baseCost;
                break;
        }
    }
    return 0;
};


CO_ALTAIR.getOffensiveReduction = function (co, attacker, atkPosX, atkPosY,
    defender, defPosX, defPosY, isDefender, action, luckMode, map) {
    if (CO.isActive(co)) {



        switch (co.getPowerMode()) {

            case GameEnums.PowerMode_Power:


                var variables = co.getVariables();
                var towerNumber = variables.createVariable("TowerNumber");

                GameConsole.print("Enemy offensive reduction on power: " + towerNumber.readDataInt32() * 10, 1);
                return towerNumber.readDataInt32() * 20;
                break;

            case GameEnums.PowerMode_Tagpower:
            case GameEnums.PowerMode_Superpower:
            default:


                break;
        }


    }
    return 0;
};





CO_ALTAIR.getDeffensiveReduction = function (co, attacker, atkPosX, atkPosY,
    defender, defPosX, defPosY, isAttacker, action, luckmode, map) {
    if (CO.isActive(co)) {


        switch (co.getPowerMode()) {

            case GameEnums.PowerMode_Power:

                var variables = co.getVariables();
                var towerNumber = variables.createVariable("TowerNumber");

                GameConsole.print("Enemy defensivereduction on power: " + towerNumber.readDataInt32() * 10, 1);
                return towerNumber.readDataInt32() * 20;
                break;

            case GameEnums.PowerMode_Tagpower:
            case GameEnums.PowerMode_Superpower:
            default:

                break;
        }

    }
    return 0;
};



CO_ALTAIR.getTerrainDefenseModifier = function (co, unit, posX, posY, map) {
    if (CO.isActive(co)) {
        switch (co.getPowerMode()) {
            case GameEnums.PowerMode_Tagpower:
            case GameEnums.PowerMode_Superpower:
            case GameEnums.PowerMode_Power:
            default:

                if (map !== null) {
                    if (map.onMap(posX, posY)) {
                        var building = map.getTerrain(posX, posY).getBuilding();

                        if (building !== null)

                            return 2;
                    }
                }
                break;


        }
    }
    return 0;
};





CO_ALTAIR.getOffensiveBonus = function (co, attacker, atkPosX, atkPosY,
    defender, defPosX, defPosY, isDefender, action, luckMode, map) {

    if (co.getIsCO0() === true) {
        switch (co.getPowerMode()) {

            case GameEnums.PowerMode_Tagpower:
            case GameEnums.PowerMode_Superpower:
            case GameEnums.PowerMode_Power:
            default:

                var ret = 0;

                if (co.inCORange(Qt.point(atkPosX, atkPosY), attacker) && co.getPowerMode() > GameEnums.PowerMode_Off) {
                    ret += 20;
                }

                var distance = globals.getDistance(Qt.point(atkPosX, atkPosY), attacker.getPosition());

                if (distance < 3 && !isDefender) {

                    GameConsole.print("Distance of attacker and firepower boost activated: " + distance, 1);

                    ret += 10;
                }

                GameConsole.print("RET value on the offensive function" + ret, 1);
                return ret;
                break;
        }
    }
    return 0;

};

CO_ALTAIR.getDeffensiveBonus = function (co, attacker, atkPosX, atkPosY,
    defender, defPosX, defPosY, isDefender, action, luckMode, map) {
    if (co.getIsCO0() === true) {
        switch (co.getPowerMode()) {

            case GameEnums.PowerMode_Tagpower:
            case GameEnums.PowerMode_Superpower:
            case GameEnums.PowerMode_Power:
                return 10;
                break;
            default:
                if (co.inCORange(Qt.point(defPosX, defPosY), defender)) {
                    return 20;
                }
                return 0;
                break;
        }
    }
    return 0;
};